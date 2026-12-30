import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

const DB_BINDING = 'DB'
const DEFAULT_OUTPUT = resolve('menu-list.json')
const WRANGLER_BIN = resolve('node_modules', 'wrangler', 'bin', 'wrangler.js')

let resolvedAccountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim() || ''

/**
 * Reads the target D1 database_id for DB_BINDING from wrangler.jsonc (if present).
 */
function getConfiguredDatabaseId() {
  const configPath = resolve('wrangler.jsonc')
  if (!existsSync(configPath)) return ''

  try {
    const raw = readFileSync(configPath, 'utf-8')
      .replace(/^\s*\/\/.*$/gm, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
    const config = JSON.parse(raw)
    const match = config.d1_databases?.find(db => db.binding === DB_BINDING)
    return match?.database_id || ''
  } catch {
    return ''
  }
}

function runWrangler(args, accountId = resolvedAccountId) {
  const env = { ...process.env }
  if (accountId) {
    env.CLOUDFLARE_ACCOUNT_ID = accountId
  } else {
    delete env.CLOUDFLARE_ACCOUNT_ID
  }

  return spawnSync(process.execPath, [WRANGLER_BIN, ...args], {
    encoding: 'utf-8',
    env
  })
}

function resolveAccountIdFromOutput(errorText) {
  const databaseId = getConfiguredDatabaseId()
  if (!databaseId) return ''

  const accountIds = [...new Set([...errorText.matchAll(/`([a-f0-9]{32})`/g)].map(m => m[1]))]
  for (const accountId of accountIds) {
    const res = runWrangler(['d1', 'list', '--json'], accountId)
    if (res.status !== 0 || !res.stdout) continue

    try {
      const databases = JSON.parse(res.stdout)
      if (Array.isArray(databases) && databases.some(db => db.uuid === databaseId)) {
        return accountId
      }
    } catch {
      // Ignore malformed JSON and continue checking remaining accounts
    }
  }

  return ''
}

function queryD1Remote(sql) {
  const args = ['d1', 'execute', DB_BINDING, '--remote', '--json', '--command', sql]
  let res = runWrangler(args)

  if (res.status !== 0 && !resolvedAccountId) {
    const combinedOutput = `${res.stderr || ''}\n${res.stdout || ''}`
    if (combinedOutput.includes('More than one account available')) {
      const matchedId = resolveAccountIdFromOutput(combinedOutput)
      if (matchedId) {
        resolvedAccountId = matchedId
        res = runWrangler(args, resolvedAccountId)
      }
    }
  }

  if (res.status !== 0) {
    console.error(res.stderr || res.stdout || 'Wrangler command failed.')
    process.exit(res.status ?? 1)
  }

  const parsed = JSON.parse(res.stdout)
  return parsed[0]?.results ?? []
}

function parseVariants(rawVariants, fallbackCurrency) {
  if (!rawVariants) return []

  try {
    const parsed = typeof rawVariants === 'string' ? JSON.parse(rawVariants) : rawVariants
    if (!Array.isArray(parsed)) return []

    return parsed
      .filter(v => v && (v.label || v.name))
      .map(v => ({
        name: String(v.label ?? v.name ?? '').trim(),
        price: Number(v.price ?? 0),
        currency: v.currency || fallbackCurrency || 'USD'
      }))
  } catch {
    return []
  }
}

const customPath = process.argv[2]
const outputPath = customPath ? resolve(customPath) : DEFAULT_OUTPUT

const outputDir = dirname(outputPath)
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true })
}

console.log(`Exporting menu data from remote D1 database (${DB_BINDING}) to: ${outputPath}`)

const categories = queryD1Remote(
  'SELECT id, name, sort_order FROM categories ORDER BY sort_order ASC, name ASC;'
)

const items = queryD1Remote(
  'SELECT id, name, category_id, price, currency, image_url, description, is_available, has_variants, variants FROM menu_items ORDER BY created_at ASC, name ASC;'
)

const categoryIds = new Set(categories.map(c => c.id))
const itemsByCategory = new Map()
const uncategorizedItems = []

for (const row of items) {
  const currency = row.currency || 'USD'
  const formattedItem = {
    name: row.name,
    categoryId: row.category_id ?? null,
    price: Number(row.price),
    currency,
    imageUrl: row.image_url ?? null,
    description: row.description ?? '',
    isAvailable: Boolean(row.is_available),
    hasVariants: Boolean(row.has_variants),
    variants: parseVariants(row.variants, currency)
  }

  if (row.category_id && categoryIds.has(row.category_id)) {
    if (!itemsByCategory.has(row.category_id)) {
      itemsByCategory.set(row.category_id, [])
    }
    itemsByCategory.get(row.category_id).push(formattedItem)
  } else {
    uncategorizedItems.push(formattedItem)
  }
}

const exportedCategories = categories.map(cat => ({
  id: cat.id,
  name: cat.name,
  items: itemsByCategory.get(cat.id) ?? []
}))

if (uncategorizedItems.length > 0) {
  exportedCategories.push({
    id: null,
    name: 'Uncategorized',
    items: uncategorizedItems
  })
}

const output = {
  categories: exportedCategories
}

writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf-8')

const sizeKB = (statSync(outputPath).size / 1024).toFixed(2)
console.log(
  `Backup completed successfully: ${categories.length} categories, ${items.length} items (${sizeKB} KB) -> ${outputPath}`
)
