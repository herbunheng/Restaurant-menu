import { OpenAPIHono } from '@hono/zod-openapi';
import {
  listCategoriesController,
  createCategoryController,
  updateCategoryController,
  deleteCategoryController,
} from '../controllers/categories.controller';
import type { AppEnv } from '../types';

export const categoriesRouter = new OpenAPIHono<AppEnv>();

// GET /api/categories
categoriesRouter.get('/', listCategoriesController);

// POST /api/categories
categoriesRouter.post('/', createCategoryController);

// PUT /api/categories/:id
categoriesRouter.put('/:id', updateCategoryController);

// DELETE /api/categories/:id
categoriesRouter.delete('/:id', deleteCategoryController);
