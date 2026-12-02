import type { Context } from 'hono';
import {
  createSuccessResponse,
  createErrorResponse,
  formatRiel,
  TelegramVerifyInputSchema,
  TelegramWebAppUserSchema,
  TelegramStaffOrderInputSchema,
  TelegramStaffPayInputSchema,
  TelegramRequestOrderInputSchema,
  type TelegramWebAppUser,
  type Staff,
  type Order,
  type OrderItem,
} from '@restaurant-menu/shared';
import { desc, eq } from 'drizzle-orm';
import { getDb } from '../db';
import { siteSettings } from '../db/schema/site_settings';
import { orders } from '../db/schema/orders';
import { paymentMethods } from '../db/schema/payment_methods';
import { getAllStaffRecords } from './staff.controller';
import { sendTelegramNotification } from '../services/notification';
import type { AppEnv } from '../types';

function escapeTelegramHtml(value?: string | null): string {
  return (value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatOrderItemsForTelegram(items: OrderItem[]): string[] {
  return items.map((item) => {
    const variant = item.variantLabel ? ` (${escapeTelegramHtml(item.variantLabel)})` : '';
    const itemNote = item.note ? ` — <i>${escapeTelegramHtml(item.note)}</i>` : '';
    return `• ${escapeTelegramHtml(item.name)}${variant} <b>×${item.quantity}</b> ($${(item.price * item.quantity).toFixed(2)})${itemNote}`;
  });
}

async function notifyTelegramGroupForStaffOrder(
  d1: AppEnv['Bindings']['DB'],
  params: {
    order: Order
    addedItems: OrderItem[]
    staffMember: Staff
    isAppend: boolean
    orderNote?: string
  },
): Promise<{ sent: boolean; error?: string }> {
  try {
    const { order, addedItems, staffMember, isAppend, orderNote } = params;
    const header = isAppend
      ? `➕ <b>ថែមមុខម្ហូបចូលតុ (Order #${order.orderNumber})</b>`
      : `🧾 <b>Order ថ្មីពី Staff (Order #${order.orderNumber})</b>`;

    const lines = [
      header,
      `🪑 <b>តុ:</b> ${escapeTelegramHtml(order.tableNumber)}`,
      `👤 <b>បុគ្គលិក:</b> ${escapeTelegramHtml(staffMember.name)} (${escapeTelegramHtml(staffMember.role)})`,
      '',
      ...formatOrderItemsForTelegram(addedItems),
      '',
      `💵 <b>សរុបតុ:</b> $${Number(order.totalAmount).toFixed(2)} (${formatRiel(order.totalAmount)} ៛)`,
      orderNote ? `📝 <b>ចំណាំ:</b> ${escapeTelegramHtml(orderNote)}` : '',
    ].filter(Boolean);

    const res = await sendTelegramNotification(d1, lines.join('\n'));
    if (!res.success) {
      console.warn('[Telegram Staff Order Alert]', res.error);
    }
    return {
      sent: res.success,
      error: res.error,
    };
  } catch (err: any) {
    const errorMsg = err?.message || 'Failed to send Telegram group alert';
    console.warn('[Telegram Staff Order Alert]', errorMsg);
    return { sent: false, error: errorMsg };
  }
}

async function notifyTelegramGroupForStaffPayment(
  d1: AppEnv['Bindings']['DB'],
  params: {
    order: Order
    staffMember: Staff
    paymentMethodName: string
    paidAmount: number
    note?: string
  },
): Promise<{ sent: boolean; error?: string }> {
  try {
    const { order, staffMember, paymentMethodName, paidAmount, note } = params;
    const totalAmount = Number(order.totalAmount) || 0;
    const lines = [
      `💰 <b>បញ្ជាក់ការទូទាត់ប្រាក់ (Order #${order.orderNumber})</b>`,
      `🪑 <b>តុ:</b> ${escapeTelegramHtml(order.tableNumber)}`,
      `💳 <b>បង់តាម:</b> ${escapeTelegramHtml(paymentMethodName)}`,
      `💵 <b>ទឹកប្រាក់បានបង់:</b> $${paidAmount.toFixed(2)} (${formatRiel(paidAmount)} ៛)`,
      `🧾 <b>សរុបវិក្កយបត្រ:</b> $${totalAmount.toFixed(2)} (${formatRiel(totalAmount)} ៛)`,
      `👤 <b>បញ្ជាក់ដោយ:</b> ${escapeTelegramHtml(staffMember.name)} (${escapeTelegramHtml(staffMember.role)})`,
      note ? `📝 <b>ចំណាំ:</b> ${escapeTelegramHtml(note)}` : '',
    ].filter(Boolean);

    const res = await sendTelegramNotification(d1, lines.join('\n'));
    if (!res.success) {
      console.warn('[Telegram Staff Payment Alert]', res.error);
    }
    return {
      sent: res.success,
      error: res.error,
    };
  } catch (err: any) {
    const errorMsg = err?.message || 'Failed to send Telegram payment alert';
    console.warn('[Telegram Staff Payment Alert]', errorMsg);
    return { sent: false, error: errorMsg };
  }
}

function normalizeTelegramHandle(value?: string | null): string {
  return (value ?? '')
    .trim()
    .replace(/^https?:\/\/(t\.me|telegram\.me)\//i, '')
    .replace(/^(t\.me|telegram\.me)\//i, '')
    .replace(/^@+/, '')
    .split(/[/?#]/)[0]
    ?.trim()
    .toLowerCase() ?? '';
}

async function resolveTelegramBotToken(c: Context<AppEnv>): Promise<string> {
  if (c.env?.DB) {
    const db = getDb(c.env.DB);
    const config = await db.select().from(siteSettings).where(eq(siteSettings.id, 'default')).get();
    if (config?.telegramToken?.trim()) {
      return config.telegramToken.trim();
    }
  }
  const envRecord = c.env as unknown as Record<string, string | undefined>;
  return (envRecord?.TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '').trim();
}

/**
 * Verifies Telegram Mini App initData HMAC-SHA256 signature using Web Crypto API.
 */
async function verifyTelegramInitData(
  initData: string,
  botToken: string,
): Promise<{ valid: boolean; user: TelegramWebAppUser | null; reason?: string }> {
  try {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    if (!hash) {
      return { valid: false, user: null, reason: 'Missing hash in initData' };
    }

    const pairs: [string, string][] = [];
    params.forEach((value, key) => {
      if (key !== 'hash') {
        pairs.push([key, value]);
      }
    });
    pairs.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    const dataCheckString = pairs.map(([k, v]) => `${k}=${v}`).join('\n');

    const encoder = new TextEncoder();
    const webAppKey = await crypto.subtle.importKey(
      'raw',
      encoder.encode('WebAppData'),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const secretBytes = await crypto.subtle.sign('HMAC', webAppKey, encoder.encode(botToken));
    const secretKey = await crypto.subtle.importKey(
      'raw',
      secretBytes,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const signatureBytes = await crypto.subtle.sign('HMAC', secretKey, encoder.encode(dataCheckString));
    const computedHex = Array.from(new Uint8Array(signatureBytes))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const expectedHex = hash.toLowerCase();
    if (computedHex.length !== expectedHex.length) {
      return { valid: false, user: null, reason: 'Invalid initData signature' };
    }

    let diff = 0;
    for (let i = 0; i < computedHex.length; i++) {
      diff |= computedHex.charCodeAt(i) ^ expectedHex.charCodeAt(i);
    }
    if (diff !== 0) {
      return { valid: false, user: null, reason: 'initData signature mismatch' };
    }

    const rawUser = params.get('user');
    if (!rawUser) {
      return { valid: true, user: null };
    }

    const parsedUser = TelegramWebAppUserSchema.safeParse(JSON.parse(rawUser));
    return {
      valid: true,
      user: parsedUser.success ? parsedUser.data : null,
    };
  } catch {
    return { valid: false, user: null, reason: 'Failed to parse Telegram initData' };
  }
}

export async function findActiveStaffByTelegramUser(
  d1: AppEnv['Bindings']['DB'] | undefined,
  tgUser: TelegramWebAppUser | null,
  preloadedStaff?: Staff[],
): Promise<Staff | null> {
  if (!tgUser) return null;

  const staffRows = preloadedStaff ?? (await getAllStaffRecords(d1));
  const tgId = String(tgUser.id);
  const tgUsername = normalizeTelegramHandle(tgUser.username);

  const matched = staffRows.find((member) => {
    if (member.status !== 'active') return false;
    const handle = normalizeTelegramHandle(member.telegram);
    if (!handle) return false;
    if (handle === tgId) return true;
    return Boolean(tgUsername && handle === tgUsername);
  });

  return matched ?? null;
}

function mergeOrderItems(existing: OrderItem[], incoming: OrderItem[]): OrderItem[] {
  const merged = existing.map((item) => ({ ...item }));
  for (const next of incoming) {
    const variantLabel = next.variantLabel ?? '';
    const note = next.note ?? '';
    const found = merged.find(
      (cur) =>
        cur.menuItemId === next.menuItemId
        && (cur.variantLabel ?? '') === variantLabel
        && (cur.note ?? '') === note,
    );
    if (found) {
      found.quantity += next.quantity;
      found.subtotal = Number((found.price * found.quantity).toFixed(2));
    } else {
      merged.push({
        ...next,
        variantLabel,
        note,
        subtotal: Number((next.price * next.quantity).toFixed(2)),
      });
    }
  }
  return merged;
}

/**
 * POST /api/telegram/verify
 * Verifies Telegram WebApp initData and resolves Staff vs Customer role against /admin/staff
 */
export async function verifyTelegramRoleController(c: Context<AppEnv>) {
  const body = await c.req.json();
  const parsed = TelegramVerifyInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      createErrorResponse('VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid Telegram payload'),
      400,
    );
  }

  const [botToken, staffRows] = await Promise.all([
    resolveTelegramBotToken(c),
    getAllStaffRecords(c.env?.DB),
  ]);
  if (!botToken) {
    return c.json(
      createSuccessResponse({
        verified: false,
        role: 'customer',
        user: null,
        staff: null,
        reason: 'Telegram Bot Token is not configured in Settings',
      }),
      200,
    );
  }

  const verification = await verifyTelegramInitData(parsed.data.initData, botToken);
  if (!verification.valid) {
    return c.json(
      createSuccessResponse({
        verified: false,
        role: 'customer',
        user: null,
        staff: null,
        reason: verification.reason || 'Verification failed',
      }),
      200,
    );
  }

  const matchedStaff = await findActiveStaffByTelegramUser(c.env?.DB, verification.user, staffRows);

  return c.json(
    createSuccessResponse({
      verified: true,
      role: matchedStaff ? 'staff' : 'customer',
      user: verification.user,
      staff: matchedStaff,
      reason: matchedStaff
        ? undefined
        : 'No active staff matched your Telegram ID or @username in /admin/staff',
    }),
    200,
  );
}

/**
 * POST /api/telegram/staff-order
 * Allows verified active Staff in Telegram Mini App to create or append to POS table orders
 */
export async function createStaffTelegramOrderController(c: Context<AppEnv>) {
  const body = await c.req.json();
  const parsed = TelegramStaffOrderInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      createErrorResponse('VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid staff order payload'),
      400,
    );
  }

  const [botToken, staffRows] = await Promise.all([
    resolveTelegramBotToken(c),
    getAllStaffRecords(c.env?.DB),
  ]);
  if (!botToken) {
    return c.json(
      createErrorResponse('CONFIG_ERROR', 'Telegram Bot Token is not configured in Admin Settings'),
      403,
    );
  }

  const verification = await verifyTelegramInitData(parsed.data.initData, botToken);
  if (!verification.valid) {
    return c.json(createErrorResponse('UNAUTHORIZED', 'Invalid Telegram signature'), 401);
  }

  const staffMember = await findActiveStaffByTelegramUser(c.env?.DB, verification.user, staffRows);
  if (!staffMember) {
    return c.json(
      createErrorResponse('FORBIDDEN', 'Only active staff members can submit POS orders'),
      403,
    );
  }

  if (!c.env?.DB) {
    return c.json(
      createErrorResponse('DB_ERROR', 'Database binding is required for staff POS orders'),
      500,
    );
  }

  const { existingOrderId, tableNumber, items, note = '' } = parsed.data;
  const normalizedIncoming: OrderItem[] = items.map((it) => ({
    ...it,
    variantLabel: it.variantLabel ?? '',
    note: it.note ?? '',
    subtotal: Number((it.price * it.quantity).toFixed(2)),
  }));

  try {
    const db = getDb(c.env.DB);

    if (existingOrderId) {
      const existing = await db.select().from(orders).where(eq(orders.id, existingOrderId)).get();
      if (!existing) {
        return c.json(createErrorResponse('NOT_FOUND', 'Target active order was not found'), 404);
      }
      if (existing.paymentStatus !== 'pending' && existing.paymentStatus !== 'billed') {
        return c.json(
          createErrorResponse('CONFLICT', 'Cannot append items to a closed order'),
          409,
        );
      }

      const mergedItems = mergeOrderItems(existing.items ?? [], normalizedIncoming);
      const subtotal = Number(mergedItems.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));
      const totalAmount = Math.max(0, Number((subtotal - (existing.discount ?? 0)).toFixed(2)));
      const combinedNote = [existing.note, note.trim()].filter(Boolean).join(' | ') || null;
      const updatedAt = new Date();

      await db
        .update(orders)
        .set({
          items: mergedItems,
          subtotal,
          totalAmount,
          waiterName: staffMember.name,
          note: combinedNote,
          updatedAt,
        })
        .where(eq(orders.id, existingOrderId));

      const updatedOrder: Order = {
        ...(existing as unknown as Order),
        items: mergedItems,
        subtotal,
        totalAmount,
        waiterName: staffMember.name,
        note: combinedNote,
        updatedAt,
      };

      const telegramAlert = await notifyTelegramGroupForStaffOrder(c.env.DB, {
        order: updatedOrder,
        addedItems: normalizedIncoming,
        staffMember,
        isAppend: true,
        orderNote: note.trim(),
      });

      return c.json(createSuccessResponse({ ...updatedOrder, telegramAlert }), 200);
    }

    const latestOrder = await db.select().from(orders).orderBy(desc(orders.orderNumber)).get();
    const nextOrderNumber = (latestOrder?.orderNumber ?? 0) + 1;

    const subtotal = Number(normalizedIncoming.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));
    const now = new Date();
    const newOrder: Order = {
      id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      orderNumber: nextOrderNumber,
      tableNumber: tableNumber.trim(),
      items: normalizedIncoming,
      subtotal,
      discount: 0,
      totalAmount: subtotal,
      paymentMethod: 'cash',
      paymentStatus: 'pending',
      cashierName: staffMember.name,
      waiterName: staffMember.name,
      billedBy: null,
      billedAt: null,
      note: note.trim() || null,
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(orders).values({
      id: newOrder.id,
      orderNumber: newOrder.orderNumber,
      tableNumber: newOrder.tableNumber,
      items: newOrder.items,
      subtotal: newOrder.subtotal,
      discount: newOrder.discount,
      totalAmount: newOrder.totalAmount,
      paymentMethod: newOrder.paymentMethod,
      paymentStatus: newOrder.paymentStatus,
      cashierName: newOrder.cashierName,
      waiterName: newOrder.waiterName,
      billedBy: null,
      billedAt: null,
      note: newOrder.note,
      createdAt: now,
      updatedAt: now,
    });

    const telegramAlert = await notifyTelegramGroupForStaffOrder(c.env.DB, {
      order: newOrder,
      addedItems: normalizedIncoming,
      staffMember,
      isAppend: false,
      orderNote: note.trim(),
    });

    return c.json(createSuccessResponse({ ...newOrder, telegramAlert }), 201);
  } catch (err: any) {
    return c.json(
      createErrorResponse('DB_ERROR', err.message || 'Failed to save staff order'),
      500,
    );
  }
}

/**
 * POST /api/telegram/staff-pay
 * Allows verified active Staff in Telegram Mini App to confirm order payment and notify Telegram group
 */
export async function payStaffTelegramOrderController(c: Context<AppEnv>) {
  const body = await c.req.json();
  const parsed = TelegramStaffPayInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      createErrorResponse('VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid payment payload'),
      400,
    );
  }

  const [botToken, staffRows] = await Promise.all([
    resolveTelegramBotToken(c),
    getAllStaffRecords(c.env?.DB),
  ]);
  if (!botToken) {
    return c.json(
      createErrorResponse('CONFIG_ERROR', 'Telegram Bot Token is not configured in Admin Settings'),
      403,
    );
  }

  const verification = await verifyTelegramInitData(parsed.data.initData, botToken);
  if (!verification.valid) {
    return c.json(createErrorResponse('UNAUTHORIZED', 'Invalid Telegram signature'), 401);
  }

  const staffMember = await findActiveStaffByTelegramUser(c.env?.DB, verification.user, staffRows);
  if (!staffMember) {
    return c.json(
      createErrorResponse('FORBIDDEN', 'Only active staff members can confirm payments'),
      403,
    );
  }

  if (!c.env?.DB) {
    return c.json(
      createErrorResponse('DB_ERROR', 'Database binding is required for staff payment confirmation'),
      500,
    );
  }

  const { orderId, paymentMethod, paymentMethodName, paidAmount, note = '' } = parsed.data;

  try {
    const db = getDb(c.env.DB);
    const existing = await db.select().from(orders).where(eq(orders.id, orderId)).get();
    if (!existing) {
      return c.json(createErrorResponse('NOT_FOUND', 'Order not found'), 404);
    }
    if (existing.paymentStatus === 'paid' || existing.paymentStatus === 'cancelled') {
      return c.json(
        createErrorResponse('CONFLICT', `Order is already ${existing.paymentStatus}`),
        409,
      );
    }

    const methodRow = await db.select().from(paymentMethods).where(eq(paymentMethods.code, paymentMethod)).get();
    const resolvedMethodName = paymentMethodName.trim() || methodRow?.name || paymentMethod;

    const cleanNote = note.trim();
    const paymentNote = cleanNote
      ? `Paid $${Number(paidAmount).toFixed(2)} via ${resolvedMethodName} (${cleanNote})`
      : '';
    const combinedNote = [existing.note, paymentNote].filter(Boolean).join(' | ') || null;
    const now = new Date();

    await db
      .update(orders)
      .set({
        paymentMethod,
        paymentStatus: 'paid',
        cashierName: staffMember.name,
        billedBy: existing.billedBy || staffMember.name,
        billedAt: existing.billedAt || now,
        note: combinedNote,
        updatedAt: now,
      })
      .where(eq(orders.id, orderId));

    const updatedOrder: Order = {
      ...(existing as unknown as Order),
      paymentMethod,
      paymentStatus: 'paid',
      cashierName: staffMember.name,
      billedBy: existing.billedBy || staffMember.name,
      billedAt: existing.billedAt || now,
      note: combinedNote,
      updatedAt: now,
    };

    const telegramAlert = await notifyTelegramGroupForStaffPayment(c.env.DB, {
      order: updatedOrder,
      staffMember,
      paymentMethodName: resolvedMethodName,
      paidAmount: Number(paidAmount),
      note: cleanNote,
    });

    return c.json(
      createSuccessResponse({
        ...updatedOrder,
        paidAmount: Number(paidAmount),
        paymentMethodName: resolvedMethodName,
        telegramAlert,
      }),
      200,
    );
  } catch (err: any) {
    return c.json(
      createErrorResponse('DB_ERROR', err.message || 'Failed to confirm order payment'),
      500,
    );
  }
}

/**
 * POST /api/telegram/request-order
 * Customer Cart Request -> notifies restaurant Telegram Group (does not mutate POS orders)
 */
export async function requestCustomerOrderController(c: Context<AppEnv>) {
  const body = await c.req.json();
  const parsed = TelegramRequestOrderInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      createErrorResponse('VALIDATION_ERROR', parsed.error.issues[0]?.message || 'Invalid request payload'),
      400,
    );
  }

  if (!c.env?.DB) {
    return c.json(
      createSuccessResponse({
        sent: false,
        message: 'Please show your cart summary to our waiter.',
      }),
      200,
    );
  }

  let customerLabel = 'Customer';
  const botToken = await resolveTelegramBotToken(c);
  if (botToken && parsed.data.initData) {
    const verification = await verifyTelegramInitData(parsed.data.initData, botToken);
    if (verification.valid && verification.user) {
      const fullName = [verification.user.first_name, verification.user.last_name].filter(Boolean).join(' ').trim();
      const handle = verification.user.username ? ` (@${verification.user.username})` : '';
      customerLabel = `${fullName}${handle}`.trim() || customerLabel;
    }
  }

  const total = parsed.data.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const lines = formatOrderItemsForTelegram(parsed.data.items);

  const message = [
    '🛎️ <b>Customer Cart Request</b>',
    `👤 <b>Guest:</b> ${escapeTelegramHtml(customerLabel)}`,
    parsed.data.tableNumber ? `🪑 <b>Table:</b> ${escapeTelegramHtml(parsed.data.tableNumber)}` : '',
    '',
    ...lines,
    '',
    `💵 <b>Estimated Total:</b> $${total.toFixed(2)} (${formatRiel(total)} ៛)`,
    parsed.data.note ? `📝 <b>Note:</b> ${escapeTelegramHtml(parsed.data.note)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const result = await sendTelegramNotification(c.env.DB, message);
  return c.json(
    createSuccessResponse({
      sent: result.success,
      message: result.success
        ? 'Your request has been sent to our staff.'
        : 'Please show this cart summary to our waiter.',
    }),
    200,
  );
}
