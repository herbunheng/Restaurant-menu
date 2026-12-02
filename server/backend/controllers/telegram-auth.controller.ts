import type { Context } from 'hono';
import { setCookie } from 'hono/cookie';
import { sign } from 'hono/jwt';
import { createSuccessResponse, createErrorResponse, TelegramWebAppUserSchema } from '@restaurant-menu/shared';
import { eq } from 'drizzle-orm';
import { getDb } from '../db';
import { users, siteSettings } from '../db/schema';
import { encryptToken } from '../utils/crypto';
import { logAudit } from '../services/audit';
import type { AppEnv } from '../types';

/**
 * Verifies Telegram WebApp initData HMAC-SHA256 — same logic as telegram.controller.ts
 */
async function verifyTelegramInitData(
  initData: string,
  botToken: string,
): Promise<{ valid: boolean; userId: number | null; firstName: string; lastName: string; username: string; photoUrl: string; reason?: string }> {
  try {
    const params = new URLSearchParams(initData);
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
    return {
      valid: true,
      userId: u.id,
      firstName: u.first_name ?? '',
      lastName: u.last_name ?? '',
      username: u.username ?? '',
      photoUrl: u.photo_url ?? '',
    };
  } catch {
    return { valid: false, userId: null, firstName: '', lastName: '', username: '', photoUrl: '', reason: 'Failed to parse initData' };
  }
}

/**
 * POST /api/auth/telegram
 * Login or auto-register a user via Telegram WebApp initData.
 * Creates a JWT session identical to email/password login.
 */
export async function telegramAuthController(c: Context<AppEnv>) {
  const jwtSecret = c.env.JWT_SECRET ?? process.env.JWT_SECRET ?? 'dev_secret_key_change_in_production';

  const body = await c.req.json().catch(() => ({}));
  const initData: string = typeof body.initData === 'string' ? body.initData.trim() : '';

  if (!initData) {
    return c.json(createErrorResponse('VALIDATION_ERROR', 'initData is required'), 400);
  }

  // Resolve Telegram Bot Token from DB settings → env
  let botToken = '';
  if (c.env?.DB) {
    try {
      const db = getDb(c.env.DB);
      const cfg = await db.select({ telegramToken: siteSettings.telegramToken })
        .from(siteSettings).where(eq(siteSettings.id, 'default')).get();
      botToken = cfg?.telegramToken?.trim() ?? '';
    } catch { /* ignore */ }
  }
  if (!botToken) {
    const envRecord = c.env as unknown as Record<string, string | undefined>;
    botToken = (envRecord?.TELEGRAM_BOT_TOKEN ?? process.env.TELEGRAM_BOT_TOKEN ?? '').trim();
  }

  if (!botToken) {
    return c.json(
      createErrorResponse('CONFIG_ERROR', 'Telegram Bot Token is not configured. Please set it in Admin → Settings → Telegram.'),
      503,
    );
  }

  const verification = await verifyTelegramInitData(initData, botToken);
  if (!verification.valid || !verification.userId) {
    return c.json(
      createErrorResponse('UNAUTHORIZED', verification.reason ?? 'Invalid Telegram initData signature'),
      401,
    );
  }

  const telegramId = verification.userId;
  const displayName = [verification.firstName, verification.lastName].filter(Boolean).join(' ').trim() || `tg_${telegramId}`;
  const avatarUrl = verification.photoUrl || null;
  // Synthetic email scoped to this app — never sent anywhere
  const syntheticEmail = `tg_${telegramId}@telegram.local`;

  // No DB → return mock token for local no-binding dev
  if (!c.env?.DB) {
    const mockUser = {
      id: `tg_${telegramId}`,
      name: displayName,
      email: syntheticEmail,
      role: 'user' as const,
      avatarUrl,
      status: 'active' as const,
    };
    const rawToken = await sign({ id: mockUser.id, email: mockUser.email, role: mockUser.role, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 }, jwtSecret);
    const token = await encryptToken(rawToken, jwtSecret);
    const isProd = c.env?.ENVIRONMENT === 'production' || process.env.NODE_ENV === 'production';
    setCookie(c, 'auth_token', token, { httpOnly: true, secure: isProd, sameSite: 'Lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
    return c.json(createSuccessResponse({ token, user: mockUser }), 200);
  }

  const db = getDb(c.env.DB);

  // Find existing user by synthetic email or upsert
  let user = await db.select().from(users).where(eq(users.email, syntheticEmail)).get();

  if (!user) {
    const newId = crypto.randomUUID();
    const newUser = {
      id: newId,
      name: displayName,
      email: syntheticEmail,
      passwordHash: '', // Telegram users have no password
      role: 'user' as const,
      avatarUrl,
      status: 'active' as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await db.insert(users).values(newUser);
    user = newUser;
  } else {
    // Keep name & avatar in sync with latest Telegram profile
    const needsUpdate =
      user.name !== displayName ||
      (avatarUrl && user.avatarUrl !== avatarUrl);

    if (needsUpdate) {
      await db.update(users).set({
        name: displayName,
        avatarUrl: avatarUrl ?? user.avatarUrl,
        updatedAt: new Date(),
      }).where(eq(users.id, user.id));
      user.name = displayName;
      user.avatarUrl = avatarUrl ?? user.avatarUrl;
    }
  }

  if (user.status !== 'active') {
    return c.json(createErrorResponse('ACCOUNT_SUSPENDED', 'Your account has been suspended.'), 403);
  }

  const rawToken = await sign(
    { id: user.id, email: user.email, role: user.role, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 },
    jwtSecret,
  );
  const token = await encryptToken(rawToken, jwtSecret);

  const isProd = c.env?.ENVIRONMENT === 'production' || process.env.NODE_ENV === 'production';
  setCookie(c, 'auth_token', token, {
    httpOnly: true, secure: isProd, sameSite: 'Lax', path: '/', maxAge: 60 * 60 * 24 * 7,
  });

  await logAudit(c.env.DB, c, {
    action: 'TELEGRAM_LOGIN',
    entity: 'auth',
    userId: user.id,
    userEmail: user.email,
    userRole: user.role,
    details: { telegramId, username: verification.username || null },
  });

  const { passwordHash, ...userPayload } = user;
  return c.json(createSuccessResponse({ token, user: userPayload }), 200);
}
