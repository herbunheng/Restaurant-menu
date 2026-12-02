import { convertUsdToKhr } from '@restaurant-menu/shared'
import type { CartItem, MenuItem } from '@restaurant-menu/shared'

const CART_STORAGE_KEY = 'restaurant_menu_cart_v1'

/**
 * Shared public order cart state (persisted in localStorage)
 * រក្សាទុកមុខម្ហូបដែលភ្ញៀវបានបន្ថែមចូលកន្ត្រក (Add to Cart)
 */
export function useCart() {
  const cartItems = useState<CartItem[]>('public-cart-items', () => [])
  const isCartLoaded = useState<boolean>('public-cart-loaded', () => false)
  const targetTable = useState<string>('staff-target-table', () => '')
  const targetOrderId = useState<string>('staff-target-order-id', () => '')

  function loadCart() {
    if (!import.meta.client || isCartLoaded.value) return
    isCartLoaded.value = true
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        cartItems.value = parsed
      }
    } catch {
      // Ignore corrupted localStorage cart data
    }
  }

  function saveCart() {
    if (!import.meta.client) return
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems.value))
    } catch {
      // Ignore storage quota errors
    }
  }

  if (import.meta.client && !isCartLoaded.value) {
    loadCart()
  }

  const cartCount = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  const cartSubtotal = computed(() =>
    Number(cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2))
  )

  const cartSubtotalKhr = computed(() => convertUsdToKhr(cartSubtotal.value))

  function getItemQuantityInCart(menuItemId: string): number {
    return cartItems.value
      .filter(item => item.menuItemId === menuItemId)
      .reduce((sum, item) => sum + item.quantity, 0)
  }

  function addToCart(
    item: MenuItem,
    options?: {
      variantLabel?: string
      price?: number
      quantity?: number
      note?: string
    }
  ) {
    const variantLabel = (options?.variantLabel ?? '').trim()
    const price = Number(options?.price ?? item.price) || 0
    const quantity = Math.max(1, Math.floor(options?.quantity ?? 1))
    const note = (options?.note ?? '').trim()

    const existing = cartItems.value.find(
      entry =>
        entry.menuItemId === item.id
        && entry.variantLabel === variantLabel
        && entry.note === note
    )

    if (existing) {
      existing.quantity += quantity
    } else {
      cartItems.value.push({
        menuItemId: item.id,
        name: item.name,
        imageUrl: item.imageUrl ?? null,
        variantLabel,
        price,
        quantity,
        note
      })
    }

    saveCart()
  }

  function updateQuantity(index: number, quantity: number) {
    const target = cartItems.value[index]
    if (!target) return
    if (quantity <= 0) {
      cartItems.value.splice(index, 1)
    } else {
      target.quantity = Math.floor(quantity)
    }
    saveCart()
  }

  function updateItemNote(index: number, note: string) {
    const target = cartItems.value[index]
    if (!target) return
    target.note = note
    saveCart()
  }

  function removeFromCart(index: number) {
    if (index < 0 || index >= cartItems.value.length) return
    cartItems.value.splice(index, 1)
    saveCart()
  }

  function clearCart() {
    cartItems.value = []
    saveCart()
  }

  function setOrderTarget(tableNumber: string, existingOrderId = '') {
    targetTable.value = tableNumber
    targetOrderId.value = existingOrderId
  }

  function clearOrderTarget() {
    targetTable.value = ''
    targetOrderId.value = ''
  }

  return {
    cartItems,
    cartCount,
    cartSubtotal,
    cartSubtotalKhr,
    targetTable,
    targetOrderId,
    getItemQuantityInCart,
    addToCart,
    updateQuantity,
    updateItemNote,
    removeFromCart,
    clearCart,
    setOrderTarget,
    clearOrderTarget
  }
}
