import { OpenAPIHono } from '@hono/zod-openapi';
import {
  listOrdersController,
  createOrderController,
  updateOrderController,
  splitPayOrderController,
  getActiveOrdersController,
  getDailyReportController,
  transferTableController,
} from '../controllers/orders.controller';
import type { AppEnv } from '../types';

export const ordersRouter = new OpenAPIHono<AppEnv>();

// GET /api/orders/daily-report
ordersRouter.get('/daily-report', getDailyReportController);

// GET /api/orders/active - List all currently occupied / open tables
ordersRouter.get('/active', getActiveOrdersController);

// GET /api/orders
ordersRouter.get('/', listOrdersController);

// POST /api/orders
ordersRouter.post('/', createOrderController);

// PUT /api/orders/:id - Append items, update note, or checkout
ordersRouter.put('/:id', updateOrderController);

// POST /api/orders/:id/split-pay - Pay specific selected items from a table
ordersRouter.post('/:id/split-pay', splitPayOrderController);

// POST /api/orders/:id/transfer - Move order to empty table or merge with occupied table
ordersRouter.post('/:id/transfer', transferTableController);
