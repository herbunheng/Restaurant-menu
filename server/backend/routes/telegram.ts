import { OpenAPIHono } from '@hono/zod-openapi';
import {
  verifyTelegramRoleController,
  createStaffTelegramOrderController,
  payStaffTelegramOrderController,
  requestCustomerOrderController,
} from '../controllers/telegram.controller';
import type { AppEnv } from '../types';

export const telegramRouter = new OpenAPIHono<AppEnv>();

// POST /api/telegram/verify - Verify initData and resolve Staff vs Customer role
telegramRouter.post('/verify', verifyTelegramRoleController);

// POST /api/telegram/staff-order - Verified active staff creates/appends POS order
telegramRouter.post('/staff-order', createStaffTelegramOrderController);

// POST /api/telegram/staff-pay - Verified active staff confirms payment & notifies Telegram group
telegramRouter.post('/staff-pay', payStaffTelegramOrderController);

// POST /api/telegram/request-order - Customer sends cart request to staff Telegram group
telegramRouter.post('/request-order', requestCustomerOrderController);
