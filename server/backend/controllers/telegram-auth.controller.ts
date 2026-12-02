import type { Context } from 'hono';
import { setCookie } from 'hono/cookie';
import { sign } from 'hono/jwt';
import { createSuccessResponse, createErrorResponse, TelegramWebAppUserSchema } from '@restaurant-menu/shared';
import { eq } from 'drizzle-orm';
import { getDb } from '../db';
import { users, siteSettings } from '../db/schema';
import { encryptToken } from '../utils/crypto';
import { logAudit } from '../services/audit';
import { findActiveStaffByTelegramUser } from './telegram.controller';
import type { AppEnv } from '../types';

// ─── helpers ──────────────────────────────────────────────────────────────────

/** Resolve bot token: DB settings → env */
async function resolveBotToken(c: Context<AppEnv>): Promise<string> {
  if (c.env?.DB) {
    try {
      const db = getDb(c.env.DB);
      const cfg = await db.select({ telegramToken: siteSettings.telegramToken })
        .from(siteSettings).where(eq(siteSettings.id, 'default')).get();
      if (cfg?.telegramToken?.trim()) return cfg.telegramToken.trim();
    } catch { /* ignore */ }
  }
  const envRecord = c.env as unknown as Record<string, string | undefined>;
  return (envRecord?.TELEGRAM_BOT_TOKEN ?? process.env.TELEGRAM_BOT_TOKEN ?? '').trim();
}

/**
 * Verifies Telegram Mini App initData (HMAC-SHA256, key = HMAC("WebAppData", botToken))
 */
async function verifyTelegramInitData(
  initData: string,
  botToken: string,
): Promise<{ valid: boolean; userId: number | null; firstName: string; lastName: string; username: string; photoUrl: string; reason?: string }> {
  try {
    let normalizedInitData = initData.trim();
    let params = new URLSearchParams(normalizedInitData);
    if (!params.get('hash') && normalizedInitData.includes('%26')) {
      normalizedInitData = decodeURIComponent(normalizedInitData);
      params = new URLSearchParams(normalizedInitData);
    }
    const hash = params.get('hash');
    if (!hash) return { valid: false, userId: null, firstName: '', lastName: '', username: '', photoUrl: '', reason: 'Missing hash' };

    const pairs: [string, string][] = [];
    params.forEach((value, key) => { if (key !== 'hash') pairs.push([key, value]); });
    pairs.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    const dataCheckString = pairs.map(([k, v]) => `${k}=${v}`).join('\n');

    const encoder = new TextEncoder();
    const webAppKey = await crypto.subtle.importKey('raw', encoder.encode('WebAppData'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const secretBytes = await crypto.subtle.sign('HMAC', webAppKey, encoder.encode(botToken));
    const secretKey = await crypto.subtle.importKey('raw', secretBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sigBytes = await crypto.subtle.sign('HMAC', secretKey, encoder.encode(dataCheckString));
    const computed = Array.from(new Uint8Array(sigBytes)).map(b => b.toString(16).padStart(2, '0')).join('');

    let diff = 0;
    const expected = hash.toLowerCase();
    if (computed.length !== expected.length) return { valid: false, userId: null, firstName: '', lastName: '', username: '', photoUrl: '', reason: 'Signature mismatch' };
    for (let i = 0; i < computed.length; i++) diff |= computed.charCodeAt(i) ^ expected.charCodeAt(i);
    if (diff !== 0) return { valid: false, userId: null, firstName: '', lastName: '', username: '', photoUrl: '', reason: 'Invalid signature' };

    const rawUser = params.get('user');
    if (!rawUser) return { valid: true, userId: null, firstName: '', lastName: '', username: '', photoUrl: '' };

    const parsed = TelegramWebAppUserSchema.safeParse(JSON.parse(rawUser));
    if (!parsed.success) return { valid: true, userId: null, firstName: '', lastName: '', username: '', photoUrl: '' };

    const u = parsed.data;
    return { valid: true, userId: u.id, firstName: u.first_name ?? '', lastName: u.last_name ?? '', username: u.username ?? '', photoUrl: u.photo_url ?? '' };
  } catch {
    return { valid: false, userId: null, firstName: '', lastName: '', username: '', photoUrl: '', reason: 'Failed to parse initData' };
  }
}

/**
 * Verifies Telegram Login Widget data (web browser).
 * key = SHA256(botToken) used as HMAC-SHA256 key.
 * Docs: https://core.telegram.org/widgets/login#checking-authorization
 */
async function verifyTelegramWidgetData(
  data: Record<string, string>,
  botToken: string,
): Promise<{ valid: boolean; reason?: string }> {
  try {
    const hash = data.hash;
    if (!hash) return { valid: false, reason: 'Missing hash' };

    const authDate = parseInt(data.auth_date ?? '0', 10);
    if (!authDate || Date.now() / 1000 - authDate > 86400) {
      return { valid: false, reason: 'Auth data expired (> 24 hours)' };
    }

    const checkString = Object.keys(data)
      .filter(k => k !== 'hash')
      .sort()
      .map(k => `${k}=${data[k]}`)
      .join('\n');

    const encoder = new TextEncoder();
    const tokenHashBuf = await crypto.subtle.digest('SHA-256', encoder.encode(botToken));
    const secretKey = await crypto.subtle.importKey('raw', tokenHashBuf, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sigBytes = await crypto.subtle.sign('HMAC', secretKey, encoder.encode(checkString));
    const computed = Array.from(new Uint8Array(sigBytes)).map(b => b.toString(16).padStart(2, '0')).join('');

    let diff = 0;
    const expected = hash.toLowerCase();
    if (computed.length !== expected.length) return { valid: false, reason: 'Signature mismatch' };
    for (let i = 0; i < computed.length; i++) diff |= computed.charCodeAt(i) ^ expected.charCodeAt(i);
    return diff === 0 ? { valid: true } : { valid: false, reason: 'Invalid signature' };
  } catch {
    return { valid: false, reason: 'Failed to verify widget data' };
  }
}

/** Find or create user, issue JWT cookie, return response */
async function issueSession(
  c: Context<AppEnv>,
  jwtSecret: string,
  params: { telegramId: number; displayName: string; avatarUrl: string | null; username: string; action: string },
) {
  const { telegramId, displayName, avatarUrl, username, action } = params;
  const syntheticEmail = `tg_${telegramId}@telegram.local`;

  const staffProfile = await findActiveStaffByTelegramUser(c.env?.DB, {
    id: telegramId,
    first_name: displayName,
    username: username || undefined,
  });

  if (!c.env?.DB) {
    const mockUser = { id: `tg_${telegramId}`, name: displayName, email: syntheticEmail, role: 'user' as const, avatarUrl, status: 'active' as const, staffProfile };
    const rawToken = await sign({ id: mockUser.id, email: mockUser.email, role: mockUser.role, tgUsername: username || undefined, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 }, jwtSecret);
    const token = await encryptToken(rawToken, jwtSecret);
    const isProd = c.env?.ENVIRONMENT === 'production' || process.env.NODE_ENV === 'production';
    setCookie(c, 'auth_token', token, { httpOnly: true, secure: isProd, sameSite: 'Lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
    return c.json(createSuccessResponse({ token, user: mockUser }), 200);
  }

  const db = getDb(c.env.DB);
  let user = await db.select().from(users).where(eq(users.email, syntheticEmail)).get();

  if (!user) {
    const newId = crypto.randomUUID();
    const newUser = { id: newId, name: displayName, email: syntheticEmail, passwordHash: '', role: 'user' as const, avatarUrl, status: 'active' as const, createdAt: new Date(), updatedAt: new Date() };
    await db.insert(users).values(newUser);
    user = newUser;
  } else {
    const needsUpdate = user.name !== displayName || (avatarUrl && user.avatarUrl !== avatarUrl);
    if (needsUpdate) {
      await db.update(users).set({ name: displayName, avatarUrl: avatarUrl ?? user.avatarUrl, updatedAt: new Date() }).where(eq(users.id, user.id));
      user.name = displayName;
      user.avatarUrl = avatarUrl ?? user.avatarUrl;
    }
  }

  if (user.status !== 'active') {
    return c.json(createErrorResponse('ACCOUNT_SUSPENDED', 'Your account has been suspended.'), 403);
  }

  const rawToken = await sign({ id: user.id, email: user.email, role: user.role, tgUsername: username || undefined, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 }, jwtSecret);
  const token = await encryptToken(rawToken, jwtSecret);
  const isProd = c.env?.ENVIRONMENT === 'production' || process.env.NODE_ENV === 'production';
  setCookie(c, 'auth_token', token, { httpOnly: true, secure: isProd, sameSite: 'Lax', path: '/', maxAge: 60 * 60 * 24 * 7 });

  await logAudit(c.env.DB, c, { action, entity: 'auth', userId: user.id, userEmail: user.email, userRole: user.role, details: { telegramId, username: username || null } });

  const { passwordHash, ...userPayload } = user;
  return c.json(createSuccessResponse({ token, user: { ...userPayload, staffProfile } }), 200);
}

// ─── controllers ──────────────────────────────────────────────────────────────

/**
 * POST /api/auth/telegram
 * Login or auto-register via Telegram Mini App initData.
 */
export async function telegramAuthController(c: Context<AppEnv>) {
  const jwtSecret = c.env.JWT_SECRET ?? process.env.JWT_SECRET ?? 'dev_secret_key_change_in_production';
  const body = await c.req.json().catch(() => ({}));
  const initData: string = typeof body.initData === 'string' ? body.initData.trim() : '';

  if (!initData) {
    return c.json(createErrorResponse('VALIDATION_ERROR', 'initData is required'), 400);
  }

  const botToken = await resolveBotToken(c);
  if (!botToken) {
    return c.json(createErrorResponse('CONFIG_ERROR', 'Telegram Bot Token is not configured. Please set it in Admin → Settings → Telegram.'), 503);
  }

  const verification = await verifyTelegramInitData(initData, botToken);
  if (!verification.valid || !verification.userId) {
    return c.json(createErrorResponse('UNAUTHORIZED', verification.reason ?? 'Invalid Telegram initData signature'), 401);
  }

  return issueSession(c, jwtSecret, {
    telegramId: verification.userId,
    displayName: [verification.firstName, verification.lastName].filter(Boolean).join(' ').trim() || `tg_${verification.userId}`,
    avatarUrl: verification.photoUrl || null,
    username: verification.username,
    action: 'TELEGRAM_LOGIN',
  });
}

/**
 * POST /api/auth/telegram-widget
 * Login or auto-register via Telegram Login Widget (web browser).
 * Body: { id, first_name, last_name?, username?, photo_url?, auth_date, hash }
 */
export async function telegramWidgetAuthController(c: Context<AppEnv>) {
  const jwtSecret = c.env.JWT_SECRET ?? process.env.JWT_SECRET ?? 'dev_secret_key_change_in_production';
  const body = await c.req.json().catch(() => ({}));

  const telegramId = Number(body.id);
  const authDate = String(body.auth_date ?? '');
  const hash = String(body.hash ?? '');
  if (!telegramId || !authDate || !hash) {
    return c.json(createErrorResponse('VALIDATION_ERROR', 'Missing required fields: id, auth_date, hash'), 400);
  }

  const botToken = await resolveBotToken(c);
  if (!botToken) {
    return c.json(createErrorResponse('CONFIG_ERROR', 'Telegram Bot Token is not configured.'), 503);
  }

  const widgetData: Record<string, string> = {};
  for (const key of ['id', 'first_name', 'last_name', 'username', 'photo_url', 'auth_date', 'hash']) {
    if (body[key] !== undefined && body[key] !== null && String(body[key]).length > 0) {
      widgetData[key] = String(body[key]);
    }
  }

  const result = await verifyTelegramWidgetData(widgetData, botToken);
  if (!result.valid) {
    return c.json(createErrorResponse('UNAUTHORIZED', result.reason ?? 'Invalid Telegram widget signature'), 401);
  }

  const firstName = String(body.first_name ?? '');
  const lastName = String(body.last_name ?? '');
  const displayName = [firstName, lastName].filter(Boolean).join(' ').trim() || `tg_${telegramId}`;

  return issueSession(c, jwtSecret, {
    telegramId,
    displayName,
    avatarUrl: body.photo_url ? String(body.photo_url) : null,
    username: body.username ? String(body.username) : '',
    action: 'TELEGRAM_WIDGET_LOGIN',
  });
}
