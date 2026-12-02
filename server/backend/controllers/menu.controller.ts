import type { Context } from 'hono';
import { createSuccessResponse, createErrorResponse, type MenuItem } from '@restaurant-menu/shared';
import { eq, desc } from 'drizzle-orm';
import { getDb } from '../db';
import { menuItems, categories } from '../db/schema';
import type { AppEnv } from '../types';

// In-memory fallback if D1 database is not yet bound in local development
const mockMenuItems: MenuItem[] = [
  // ── Main Course ───────────────────────────────────────────────
  {
    id: 'item_01', name: 'Beef Lok Lak (ឡុកឡាក់សាច់គោ)',
    categoryId: 'cat_main', categoryName: 'Main Course (ម្ហូបកុម្ម៉ង់)',
    price: 4.5, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    description: 'ឡុកឡាក់សាច់គោ ជាម្ហូបខ្មែរប្រពៃណី ជាមួយស្លឹកណាំងម្លូ ប៉េងប៉ោះ ត្រសក់ និងទឹកជ្រលក់ម្រេចក្រូចឆ្មារ ។',
    isAvailable: true, hasVariants: true,
    variants: [{ label: 'ចានតូច (Small)', price: 4.5 }, { label: 'ចានកណ្តាល (Medium)', price: 6.5 }, { label: 'ចានធំ (Large)', price: 8.5 }],
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'item_02', name: 'Chicken Fried Rice (បាយឆាមាន់)',
    categoryId: 'cat_main', categoryName: 'Main Course (ម្ហូបកុម្ម៉ង់)',
    price: 3.5, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80',
    description: 'បាយឆាមាន់ ជាមួយស៊ុត ខ្ទឹម ខ្ទឹមបារាំង ស្ព័រ ចៀនស្ងួតឆ្ងាញ់ ហូបជាមួយទឹកជ្រលក់ស៊ីអ៊ីវ ។',
    isAvailable: true, hasVariants: true,
    variants: [{ label: 'ចានតូច (Small)', price: 3.5 }, { label: 'ចានធំ (Large)', price: 5.5 }],
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'item_03', name: 'Pork Grilled (សាច់ជ្រូកអាំង)',
    categoryId: 'cat_main', categoryName: 'Main Course (ម្ហូបកុម្ម៉ង់)',
    price: 5.0, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=600&q=80',
    description: 'សាច់ជ្រូកអាំងជាមួយទឹកជ្រលក់ខ្មែរ ហូបជាមួយបាយ ឬបន្លែស្ការ ។',
    isAvailable: true, hasVariants: false, variants: [],
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'item_04', name: 'Beef Noodle Stir-Fry (គុយទាវឆាសាច់គោ)',
    categoryId: 'cat_main', categoryName: 'Main Course (ម្ហូបកុម្ម៉ង់)',
    price: 4.0, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?auto=format&fit=crop&w=600&q=80',
    description: 'គុយទាវចៀនជាមួយសាច់គោ ខ្ទឹម ស្ព័រ ទឹកជ្រលក់ oyster ហូបក្តៅៗ ។',
    isAvailable: true, hasVariants: false, variants: [],
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'item_05', name: 'Shrimp with Pepper (បង្គាឆ្អិន)',
    categoryId: 'cat_main', categoryName: 'Main Course (ម្ហូបកុម្ម៉ង់)',
    price: 7.0, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80',
    description: 'បង្គាស្រស់ ចៀនជាមួយម្រេចខ្មៅ ខ្ទឹម ប៊ឺ ហូបក្តៅៗ ។',
    isAvailable: true, hasVariants: false, variants: [],
    createdAt: new Date(), updatedAt: new Date(),
  },
  // ── Soups & Curries ───────────────────────────────────────────
  {
    id: 'item_06', name: 'Fish Amok (អាម៉ុកត្រី)',
    categoryId: 'cat_soup', categoryName: 'Soups & Curries (ស៊ុប & សម្ល)',
    price: 5.5, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80',
    description: 'ម្ហូបខ្មែរប្រពៃណី ត្រីចំហុយជាមួយ Kroeung Paste ទឹកដោះគោ coconut ព័ទ្ធដោយស្លឹកចេក ។',
    isAvailable: true, hasVariants: false, variants: [],
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'item_07', name: 'Beef Pho (ហ្វូសាច់គោ)',
    categoryId: 'cat_soup', categoryName: 'Soups & Curries (ស៊ុប & សម្ល)',
    price: 4.5, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?auto=format&fit=crop&w=600&q=80',
    description: 'គុយទាវ Pho ស្ងោរជ្រៅ ជាមួយ Broth Brisket ស្ព័រ Basil ។',
    isAvailable: true, hasVariants: false, variants: [],
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'item_08', name: 'Green Chicken Curry (Kari មាន់)',
    categoryId: 'cat_soup', categoryName: 'Soups & Curries (ស៊ុប & សម្ល)',
    price: 5.0, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=600&q=80',
    description: 'Kari មាន់ Khmer ជាមួយ Coconut Milk ដំឡូង ការ៉ុត Lemongrass ហូបជាមួយ Baguette ឬ បាយ ។',
    isAvailable: true, hasVariants: false, variants: [],
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'item_09', name: 'Tom Yum Prawn (Tom Yum បង្គា)',
    categoryId: 'cat_soup', categoryName: 'Soups & Curries (ស៊ុប & សម្ល)',
    price: 6.0, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?auto=format&fit=crop&w=600&q=80',
    description: 'ស៊ុបបង្គា Tom Yum ជូរ ហឹរ ស្រស់ ជាមួយ Lemongrass Galangal Kaffir Lime Leaves ។',
    isAvailable: true, hasVariants: false, variants: [],
    createdAt: new Date(), updatedAt: new Date(),
  },
  // ── Beverages ─────────────────────────────────────────────────
  {
    id: 'item_10', name: 'Khmer Coffee (កាហ្វេខ្មែរ)',
    categoryId: 'cat_drinks', categoryName: 'Beverages (ភេសជ្ជៈ)',
    price: 1.5, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80',
    description: 'កាហ្វេខ្មែរ ទាំងក្តៅ ទឹកកក ឬ Frappe ជ្រលក់ Condensed Milk ។',
    isAvailable: true, hasVariants: true,
    variants: [{ label: 'Hot (ក្តៅ)', price: 1.5 }, { label: 'Iced (ត្រជាក់)', price: 2.0 }, { label: 'Frappe (ក្រឡុក)', price: 2.75 }],
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'item_11', name: 'Fresh Coconut (ដូង)',
    categoryId: 'cat_drinks', categoryName: 'Beverages (ភេសជ្ជៈ)',
    price: 2.0, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1555631099-11f27051a0ba?auto=format&fit=crop&w=600&q=80',
    description: 'ដូងស្រស់ ត្រជាក់ ជ្រលក់ Condensed Milk ។',
    isAvailable: true, hasVariants: false, variants: [],
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'item_12', name: 'Angkor Beer (ស្រាបៀរអង្គរ)',
    categoryId: 'cat_drinks', categoryName: 'Beverages (ភេសជ្ជៈ)',
    price: 0.75, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1608270119859-58b73f911ec5?auto=format&fit=crop&w=600&q=80',
    description: 'ស្រាបៀរអង្គរ ត្រជាក់ ។',
    isAvailable: true, hasVariants: true,
    variants: [{ label: '1 កំប៉ុង (Can)', price: 0.75 }, { label: '1 ដបធំ (Bottle)', price: 2.5 }, { label: '1 កេស 24 (Case)', price: 16.0 }],
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'item_13', name: 'Fresh Fruit Smoothie (Smoothie ផ្លែឈើ)',
    categoryId: 'cat_drinks', categoryName: 'Beverages (ភេសជ្ជៈ)',
    price: 2.5, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=600&q=80',
    description: 'Smoothie ផ្លែឈើស្រស់ Mango Watermelon Pineapple ឬ Mixed ។',
    isAvailable: true, hasVariants: true,
    variants: [{ label: 'Mango (ស្វាយ)', price: 2.5 }, { label: 'Watermelon (ឪឡឹក)', price: 2.0 }, { label: 'Mixed (ចម្រុះ)', price: 3.0 }],
    createdAt: new Date(), updatedAt: new Date(),
  },
  // ── Desserts ───────────────────────────────────────────────────
  {
    id: 'item_14', name: 'Mango Sticky Rice (បាយដំណើបស្វាយ)',
    categoryId: 'cat_desserts', categoryName: 'Desserts (បង្អែម)',
    price: 3.5, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=600&q=80',
    description: 'បាយដំណើប Coconut ស្វាយ Sesame Seeds ។',
    isAvailable: true, hasVariants: false, variants: [],
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'item_15', name: 'Banana Fritters (ចេកចៀន)',
    categoryId: 'cat_desserts', categoryName: 'Desserts (បង្អែម)',
    price: 2.0, currency: 'USD',
    imageUrl: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
    description: 'ចេកចៀន Sesame Seeds Condensed Milk ។',
    isAvailable: true, hasVariants: false, variants: [],
    createdAt: new Date(), updatedAt: new Date(),
  },
];

export async function listMenuItemsController(c: Context<AppEnv>) {
  const categoryFilter = c.req.query('category');
  const search = c.req.query('search')?.toLowerCase();

  if (!c.env?.DB) {
    let filtered = [...mockMenuItems];
    if (categoryFilter) {
      filtered = filtered.filter((i) => i.categoryId === categoryFilter);
    }
    if (search) {
      filtered = filtered.filter(
        (i) => i.name.toLowerCase().includes(search) || (i.description && i.description.toLowerCase().includes(search))
      );
    }
    return c.json(createSuccessResponse(filtered), 200);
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
    mockMenuItems.unshift(newItem);
    return c.json(createSuccessResponse(newItem), 201);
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
    const idx = mockMenuItems.findIndex((i) => i.id === id);
    if (idx !== -1) {
      mockMenuItems[idx] = { ...mockMenuItems[idx], ...updateData };
      return c.json(createSuccessResponse(mockMenuItems[idx]), 200);
    }
    return c.json(createErrorResponse('NOT_FOUND', 'Item not found'), 404);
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
    const idx = mockMenuItems.findIndex((i) => i.id === id);
    if (idx !== -1) mockMenuItems.splice(idx, 1);
    return c.json(createSuccessResponse({ id }), 200);
  }

  try {
    const db = getDb(c.env.DB);
    await db.delete(menuItems).where(eq(menuItems.id, id));
    return c.json(createSuccessResponse({ id }), 200);
  } catch (err: any) {
    return c.json(createErrorResponse('DB_ERROR', err.message || 'Failed to delete menu item'), 500);
  }
}
