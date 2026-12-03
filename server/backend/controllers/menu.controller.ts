import type { Context } from 'hono';
import { createSuccessResponse, createErrorResponse } from '@restaurant-menu/shared';
import { eq, desc } from 'drizzle-orm';
import { getDb } from '../db';
import { menuItems, categories } from '../db/schema';
import type { AppEnv } from '../types';

export async function listMenuItemsController(c: Context<AppEnv>) {
  const categoryFilter = c.req.query('category');
  const search = c.req.query('search')?.toLowerCase();

  if (!c.env?.DB) {
    return c.json(createErrorResponse('DB_MISSING', 'Database binding missing'), 500);
  }

  try {
    const db = getDb(c.env.DB);
    const query = db
      .select({
        id: menuItems.id,
        name: menuItems.name,
        categoryId: menuItems.categoryId,
        price: menuItems.price,
        currency: menuItems.currency,
        imageUrl: menuItems.imageUrl,
        description: menuItems.description,
        isAvailable: menuItems.isAvailable,
        hasVariants: menuItems.hasVariants,
        variants: menuItems.variants,
        createdAt: menuItems.createdAt,
        updatedAt: menuItems.updatedAt,
        categoryName: categories.name,
      })
      .from(menuItems)
      .leftJoin(categories, eq(menuItems.categoryId, categories.id))
      .orderBy(desc(menuItems.createdAt));

    const rows = await query.all();
    let result = rows;

    if (categoryFilter) {
      result = result.filter((r) => r.categoryId === categoryFilter);
    }
    if (search) {
      result = result.filter(
        (r) => r.name.toLowerCase().includes(search) || (r.description && r.description.toLowerCase().includes(search))
      );
    }

    return c.json(createSuccessResponse(result), 200);
  } catch (err: any) {
    return c.json(createErrorResponse('DB_ERROR', err.message || 'Failed to list menu items'), 500);
  }
}

export async function createMenuItemController(c: Context<AppEnv>) {
  const body = await c.req.json();
  const name = (body.name || '').trim();

  if (!name) {
    return c.json(createErrorResponse('VALIDATION_ERROR', 'Item name is required'), 400);
  }

  const hasVariants = Boolean(body.hasVariants);
  const variants = Array.isArray(body.variants)
    ? body.variants
        .filter((v: any) => v && v.label && !isNaN(Number(v.price)))
        .map((v: any) => ({ label: String(v.label).trim(), price: Number(v.price) }))
    : [];

  let price = Number(body.price);
  if (hasVariants && variants.length > 0) {
    price = Math.min(...variants.map((v: any) => v.price));
  }

  if (isNaN(price) || price < 0) {
    return c.json(createErrorResponse('VALIDATION_ERROR', 'Valid price is required'), 400);
  }

  const newId = `item_${crypto.randomUUID().slice(0, 8)}`;
  const newItem = {
    id: newId,
    name,
    categoryId: body.categoryId || null,
    price,
    currency: body.currency || 'USD',
    imageUrl: body.imageUrl || null,
    description: body.description ?? '',
    isAvailable: body.isAvailable ?? true,
    hasVariants,
    variants,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  if (!c.env?.DB) {
    return c.json(createErrorResponse('DB_MISSING', 'Database binding missing'), 500);
  }

  try {
    const db = getDb(c.env.DB);
    await db.insert(menuItems).values(newItem);
    return c.json(createSuccessResponse(newItem), 201);
  } catch (err: any) {
    return c.json(createErrorResponse('DB_ERROR', err.message || 'Failed to create menu item'), 500);
  }
}

export async function updateMenuItemController(c: Context<AppEnv>) {
  const id = c.req.param('id');
  if (!id) {
    return c.json(createErrorResponse('VALIDATION_ERROR', 'Item ID is required'), 400);
  }

  const body = await c.req.json();
  const updateData: Record<string, any> = {
    updatedAt: new Date(),
  };

  if (body.name !== undefined) updateData.name = body.name.trim();
  if (body.categoryId !== undefined) updateData.categoryId = body.categoryId || null;
  if (body.price !== undefined) updateData.price = Number(body.price);
  if (body.currency !== undefined) updateData.currency = body.currency;
  if (body.imageUrl !== undefined) updateData.imageUrl = body.imageUrl;
  if (body.description !== undefined) updateData.description = body.description;
  if (body.isAvailable !== undefined) updateData.isAvailable = Boolean(body.isAvailable);

  if (body.hasVariants !== undefined) {
    updateData.hasVariants = Boolean(body.hasVariants);
  }

  if (body.variants !== undefined) {
    updateData.variants = Array.isArray(body.variants)
      ? body.variants
          .filter((v: any) => v && v.label && !isNaN(Number(v.price)))
          .map((v: any) => ({ label: String(v.label).trim(), price: Number(v.price) }))
      : [];

    if (updateData.hasVariants && updateData.variants.length > 0) {
      updateData.price = Math.min(...updateData.variants.map((v: any) => v.price));
    }
  }

  if (!c.env?.DB) {
    return c.json(createErrorResponse('DB_MISSING', 'Database binding missing'), 500);
  }

  try {
    const db = getDb(c.env.DB);
    await db.update(menuItems).set(updateData).where(eq(menuItems.id, id));
    return c.json(createSuccessResponse({ id, ...updateData }), 200);
  } catch (err: any) {
    return c.json(createErrorResponse('DB_ERROR', err.message || 'Failed to update menu item'), 500);
  }
}

export async function deleteMenuItemController(c: Context<AppEnv>) {
  const id = c.req.param('id');
  if (!id) {
    return c.json(createErrorResponse('VALIDATION_ERROR', 'Item ID is required'), 400);
  }

  if (!c.env?.DB) {
    return c.json(createErrorResponse('DB_MISSING', 'Database binding missing'), 500);
  }

  try {
    const db = getDb(c.env.DB);
    await db.delete(menuItems).where(eq(menuItems.id, id));
    return c.json(createSuccessResponse({ id }), 200);
  } catch (err: any) {
    return c.json(createErrorResponse('DB_ERROR', err.message || 'Failed to delete menu item'), 500);
  }
}
