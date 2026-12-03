import type { Context } from "hono";
import {
  createSuccessResponse,
  createErrorResponse,
  UpdateCategoryInputSchema,
} from "@restaurant-menu/shared";
import { eq, asc } from "drizzle-orm";
import { getDb } from "../db";
import { categories, type Category } from "../db/schema";
import type { AppEnv } from "../types";

export async function listCategoriesController(c: Context<AppEnv>) {
  if (!c.env?.DB) {
    return c.json(
      createErrorResponse("DB_MISSING", "Database binding missing"),
      500,
    );
  }

  try {
    const db = getDb(c.env.DB);
    const result = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.name))
      .all();
    return c.json(createSuccessResponse(result), 200);
  } catch (err: any) {
    return c.json(
      createErrorResponse(
        "DB_ERROR",
        err.message || "Failed to list categories",
      ),
      500,
    );
  }
}

export async function createCategoryController(c: Context<AppEnv>) {
  const body = await c.req.json();
  const name = (body.name || "").trim();

  if (!name) {
    return c.json(
      createErrorResponse("VALIDATION_ERROR", "Category name is required"),
      400,
    );
  }

  const newId = `cat_${crypto.randomUUID().slice(0, 8)}`;
  const newCat: Category = {
    id: newId,
    name,
    description: body.description ?? "",
    sortOrder: Number(body.sortOrder) || 0,
    createdAt: new Date(),
  };

  if (!c.env?.DB) {
    return c.json(
      createErrorResponse("DB_MISSING", "Database binding missing"),
      500,
    );
  }

  try {
    const db = getDb(c.env.DB);
    await db.insert(categories).values(newCat);
    return c.json(createSuccessResponse(newCat), 201);
  } catch (err: any) {
    return c.json(
      createErrorResponse(
        "DB_ERROR",
        err.message || "Failed to create category",
      ),
      500,
    );
  }
}

export async function updateCategoryController(c: Context<AppEnv>) {
  const id = c.req.param("id");
  if (!id) {
    return c.json(
      createErrorResponse("VALIDATION_ERROR", "Category ID is required"),
      400,
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch {
    return c.json(
      createErrorResponse("VALIDATION_ERROR", "Invalid JSON body"),
      400,
    );
  }

  const parsed = UpdateCategoryInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json(
      createErrorResponse(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid category data",
        parsed.error.flatten(),
      ),
      400,
    );
  }

  const updateData: Partial<
    Pick<Category, "name" | "description" | "sortOrder">
  > = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.description !== undefined)
    updateData.description = parsed.data.description ?? "";
  if (parsed.data.sortOrder !== undefined)
    updateData.sortOrder = parsed.data.sortOrder;

  if (Object.keys(updateData).length === 0) {
    return c.json(
      createErrorResponse("VALIDATION_ERROR", "No fields provided to update"),
      400,
    );
  }

  if (!c.env?.DB) {
    return c.json(
      createErrorResponse("DB_MISSING", "Database binding missing"),
      500,
    );
  }

  try {
    const db = getDb(c.env.DB);
    const existing = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .get();
    if (!existing) {
      return c.json(
        createErrorResponse("NOT_FOUND", "Category not found"),
        404,
      );
    }

    await db.update(categories).set(updateData).where(eq(categories.id, id));
    return c.json(createSuccessResponse({ ...existing, ...updateData }), 200);
  } catch (err: any) {
    return c.json(
      createErrorResponse(
        "DB_ERROR",
        err.message || "Failed to update category",
      ),
      500,
    );
  }
}

export async function deleteCategoryController(c: Context<AppEnv>) {
  const id = c.req.param("id");
  if (!id) {
    return c.json(
      createErrorResponse("VALIDATION_ERROR", "Category ID is required"),
      400,
    );
  }

  if (!c.env?.DB) {
    return c.json(
      createErrorResponse("DB_MISSING", "Database binding missing"),
      500,
    );
  }

  try {
    const db = getDb(c.env.DB);
    await db.delete(categories).where(eq(categories.id, id));
    return c.json(createSuccessResponse({ id }), 200);
  } catch (err: any) {
    return c.json(
      createErrorResponse(
        "DB_ERROR",
        err.message || "Failed to delete category",
      ),
      500,
    );
  }
}
