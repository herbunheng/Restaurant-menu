<script setup lang="ts">
import type {
  MenuItem,
  MenuItemVariant,
  ApiResponse,
  Order,
  TelegramStaffOrderInput,
  TelegramStaffOrderResult
} from '@restaurant-menu/shared'

// Fetch menu items — API wraps results in { success, data, timestamp }
const { data: menuData } = await useAsyncData<MenuItem[]>('home-menu', async () => {
  const res = await $fetch<ApiResponse<MenuItem[]>>('/api/menu')
  return res.data ?? []
})

const menuItems = computed(() => menuData.value ?? [])

// Shared shift, category, cart, and Telegram helpers
const { activeShift, activeShift$ } = useShift()
const { categories, selectedCategoryId } = usePublicCategories()
const {
  cartItems,
  cartCount,
  cartSubtotal,
  targetTable,
  targetOrderId,
  addToCart,
  getItemQuantityInCart,
  clearCart,
  setOrderTarget,
  clearOrderTarget
} = useCart()
const {
  isStaff,
  staffProfile,
  telegramInitData,
  telegramBottomInset,
  hapticImpact,
  hapticNotify
} = useTelegramWebApp()
const { $api } = useApi()
const toast = useToast()

// Staff Table Selection & Confirm Order Modal
const isTableModalOpen = ref(false)
const activeTables = ref<Order[]>([])
const isLoadingTables = ref(false)
const staffOrderNote = ref('')
const isConfirmingOrder = ref(false)
const tablePresets = ['តុ 1', 'តុ 2', 'តុ 3', 'តុ 4', 'តុ 5', 'តុ 6', 'តុ 7', 'តុ 8', 'តុ 9', 'តុ 10', 'ខ្ចប់']

async function fetchActiveTables() {
  if (!isStaff.value) return
  isLoadingTables.value = true
  try {
    const rows = await $api<Order[]>('/api/orders/active')
    activeTables.value = rows ?? []
  } catch {
    activeTables.value = []
  } finally {
    isLoadingTables.value = false
  }
}

function openTableSelector() {
  hapticImpact('light')
  isTableModalOpen.value = true
  fetchActiveTables()
}

function pickTable(tableName: string, existingOrderId?: string) {
  hapticImpact('light')
  if (existingOrderId !== undefined) {
    setOrderTarget(tableName, existingOrderId)
    return
  }
  const existing = activeTables.value.find(o => o.tableNumber === tableName)
  setOrderTarget(tableName, existing?.id ?? '')
}

async function confirmStaffOrder() {
  if (!isStaff.value || !cartItems.value.length || isConfirmingOrder.value) return
  const chosenTable = targetTable.value.trim()
  if (!chosenTable) {
    openTableSelector()
    return
  }

  const matchedExisting = targetOrderId.value
    || activeTables.value.find(o => o.tableNumber === chosenTable)?.id
    || undefined

  const orderItems = cartItems.value.map(item => ({
    menuItemId: item.menuItemId,
    name: item.name,
    variantLabel: item.variantLabel ?? '',
    price: Number(item.price) || 0,
    quantity: item.quantity,
    subtotal: Number((item.price * item.quantity).toFixed(2)),
    note: item.note ?? ''
  }))

  isConfirmingOrder.value = true
  try {
    if (telegramInitData.value) {
      const payload: TelegramStaffOrderInput = {
        initData: telegramInitData.value,
        existingOrderId: matchedExisting,
        tableNumber: chosenTable,
        items: orderItems,
        note: staffOrderNote.value.trim()
      }
      const saved = await $api<TelegramStaffOrderResult>('/api/telegram/staff-order', {
        method: 'POST',
        body: payload
      })
      clearCart()
      clearOrderTarget()
      staffOrderNote.value = ''
      isTableModalOpen.value = false
      hapticNotify('success')
      if (saved.telegramAlert && !saved.telegramAlert.sent) {
        toast.add({
          title: `Order #${saved.orderNumber} Confirmed (Telegram Not Sent)`,
          description: saved.telegramAlert.error || 'Check Enable Telegram Alerts & Group ID in /admin/settings',
          color: 'warning',
          icon: 'i-heroicons-exclamation-triangle'
        })
      } else {
        toast.add({
          title: `Order #${saved.orderNumber} Confirmed`,
          description: `${saved.tableNumber} · Waiter: ${staffProfile.value?.name ?? ''}`,
          color: 'success',
          icon: 'i-heroicons-check-circle'
        })
      }
    } else {
      const existingOrder = matchedExisting ? activeTables.value.find(o => o.id === matchedExisting) : undefined
      const waiterName = staffProfile.value?.name ?? ''
      if (existingOrder) {
        const mergedItems = existingOrder.items.map(i => ({ ...i }))
        for (const incoming of orderItems) {
          const found = mergedItems.find(
            m => m.menuItemId === incoming.menuItemId && (m.variantLabel ?? '') === incoming.variantLabel
          )
          if (found) {
            found.quantity += incoming.quantity
            found.subtotal = Number((found.price * found.quantity).toFixed(2))
          } else {
            mergedItems.push(incoming)
          }
        }
        const saved = await $api<Order>(`/api/orders/${existingOrder.id}`, {
          method: 'PUT',
          body: {
            items: mergedItems,
            tableNumber: existingOrder.tableNumber,
            waiterName,
            note: staffOrderNote.value.trim() || existingOrder.note
          }
        })
        toast.add({
          title: `Order #${saved.orderNumber} Updated`,
          description: `${saved.tableNumber} · Waiter: ${waiterName}`,
          color: 'success',
          icon: 'i-heroicons-check-circle'
        })
      } else {
        const saved = await $api<Order>('/api/orders', {
          method: 'POST',
          body: {
            tableNumber: chosenTable,
            items: orderItems,
            discount: 0,
            paymentMethod: 'cash',
            paymentStatus: 'pending',
            cashierName: waiterName,
            waiterName,
            note: staffOrderNote.value.trim()
          }
        })
        toast.add({
          title: `Order #${saved.orderNumber} Confirmed`,
          description: `${saved.tableNumber} · Waiter: ${waiterName}`,
          color: 'success',
          icon: 'i-heroicons-check-circle'
        })
      }
      clearCart()
      clearOrderTarget()
      staffOrderNote.value = ''
      isTableModalOpen.value = false
    }
    await navigateTo('/order')
  } catch (err: unknown) {
    hapticNotify('error')
    const message = err instanceof Error ? err.message : 'Failed to confirm order'
    toast.add({
      title: 'Confirm Order Failed',
      description: message,
      color: 'error',
      icon: 'i-heroicons-exclamation-triangle'
    })
  } finally {
    isConfirmingOrder.value = false
  }
}

// Quick-add / Variant selection modal state
const selectedModalItem = ref<MenuItem | null>(null)
const selectedVariant = ref<MenuItemVariant | null>(null)
const modalQuantity = ref(1)
const modalNote = ref('')
const isItemModalOpen = computed({
  get: () => Boolean(selectedModalItem.value),
  set: (val: boolean) => {
    if (!val) selectedModalItem.value = null
  }
})

function openItemModal(item: MenuItem) {
  if (!item.isAvailable) return
  selectedModalItem.value = item
  selectedVariant.value = item.hasVariants && item.variants?.length ? (item.variants[0] ?? null) : null
  modalQuantity.value = 1
  modalNote.value = ''
}

function handleQuickAdd(item: MenuItem) {
  if (!item.isAvailable) return
  if (item.hasVariants && item.variants?.length) {
    openItemModal(item)
    return
  }
  addToCart(item, { price: Number(item.price) || 0, quantity: 1 })
  hapticImpact('light')
  toast.add({
    title: 'Added to Order',
    description: item.name,
    color: 'success',
    icon: 'i-heroicons-shopping-bag'
  })
}

function confirmModalAdd() {
  const item = selectedModalItem.value
  if (!item) return

  const variantLabel = selectedVariant.value?.label ?? ''
  const price = selectedVariant.value ? Number(selectedVariant.value.price) : Number(item.price) || 0

  addToCart(item, {
    variantLabel,
    price,
    quantity: modalQuantity.value,
    note: modalNote.value
  })
  hapticImpact('light')
  toast.add({
    title: 'Added to Order',
    description: variantLabel ? `${item.name} (${variantLabel}) ×${modalQuantity.value}` : `${item.name} ×${modalQuantity.value}`,
    color: 'success',
    icon: 'i-heroicons-shopping-bag'
  })
  selectedModalItem.value = null
}

const modalUnitPrice = computed(() => {
  if (!selectedModalItem.value) return 0
  return selectedVariant.value
    ? Number(selectedVariant.value.price)
    : Number(selectedModalItem.value.price) || 0
})

// Map shift → category keywords
function getItemsForShift(shiftId: string): MenuItem[] {
  const keywords: Record<string, string[]> = {
    morning: ['breakfast', 'morning', 'ពេលព្រឹក', 'អាហារពេលព្រឹក'],
    moon: ['night', 'dinner', 'alcohol', 'beer', 'drink', 'wine', 'cocktail', 'food',
      'ពេលយប់', 'អាហារ', 'ស្រា', 'គ្រឿងស្រវឹង']
  }

  const kw = keywords[shiftId] ?? []
  const matchedCatIds = categories.value
    .filter(cat => kw.some(k => cat.name.toLowerCase().includes(k.toLowerCase())))
    .map(cat => cat.id)

  if (matchedCatIds.length > 0) {
    return menuItems.value.filter(
      item => item.isAvailable && item.categoryId != null && matchedCatIds.includes(item.categoryId)
    )
  }
  // Fallback: all available items
  return menuItems.value.filter(item => item.isAvailable)
}

const displayedItems = computed(() => {
  if (selectedCategoryId.value !== 'all') {
    return menuItems.value.filter(
      item => item.isAvailable && item.categoryId === selectedCategoryId.value
    )
  }
  return getItemsForShift(activeShift.value)
})

function formatPrice(item: MenuItem): string {
  if (item.hasVariants && item.variants?.length) {
    const min = Math.min(...item.variants.map(v => v.price))
    return `From $${min.toFixed(2)}`
  }
  return `$${Number(item.price).toFixed(2)}`
}
</script>

<template>
  <div class="min-h-screen pt-4">
    <!-- ==================== MENU GRID ==================== -->
    <div
      class="container mx-auto px-4 pb-16"
      :class="{ 'pb-36': isStaff && cartCount > 0 }"
    >
      <!-- Loading Skeleton -->
      <div
        v-if="!menuData"
        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
      >
        <div
          v-for="i in 10"
          :key="i"
          class="rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse aspect-[3/4]"
        />
      </div>

      <!-- Items Grid -->
      <div
        v-else-if="displayedItems.length > 0"
        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
      >
        <div
          v-for="item in displayedItems"
          :key="item.id"
          class="group relative rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col"
          @click="openItemModal(item)"
        >
          <!-- Image area -->
          <div
            class="relative w-full aspect-square bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 overflow-hidden"
          >
            <NuxtImg
              v-if="item.imageUrl"
              :src="item.imageUrl"
              :alt="item.name"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <!-- No-image placeholder -->
            <div
              v-else
              class="w-full h-full flex items-center justify-center"
            >
              <UIcon
                :name="activeShift$.icon"
                class="w-14 h-14 opacity-20"
                :class="activeShift$.color"
              />
            </div>
            <!-- In-cart quantity badge -->
            <ClientOnly>
              <div
                v-if="getItemQuantityInCart(item.id) > 0"
                class="absolute top-2 left-2 bg-primary-600 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-xs"
              >
                ×{{ getItemQuantityInCart(item.id) }}
              </div>
            </ClientOnly>
            <!-- Sold Out overlay -->
            <div
              v-if="!item.isAvailable"
              class="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm"
            >
              <span class="text-white text-xs font-bold bg-red-500 px-2 py-1 rounded-full">Sold Out</span>
            </div>
            <!-- Variant count badge -->
            <div
              v-if="item.hasVariants && item.variants?.length"
              class="absolute top-2 right-2 bg-black/55 backdrop-blur-sm text-white text-xs font-semibold px-2 py-0.5 rounded-full"
            >
              {{ item.variants.length }} sizes
            </div>
          </div>

          <!-- Info -->
          <div class="p-3 flex flex-col flex-1 justify-between gap-1.5">
            <p class="text-sm font-bold text-gray-900 dark:text-white leading-snug line-clamp-2">
              {{ item.name }}
            </p>
            <div class="flex items-center justify-between gap-1 mt-auto">
              <span
                class="text-sm font-black"
                :style="{ color: activeShift$.accent }"
              >
                {{ formatPrice(item) }}
              </span>
              <button
                type="button"
                class="w-7 h-7 rounded-full flex items-center justify-center text-white transition-all hover:scale-110 active:scale-90 flex-shrink-0 cursor-pointer"
                :style="{ background: activeShift$.accent }"
                :aria-label="`Add ${item.name}`"
                @click.stop="handleQuickAdd(item)"
              >
                <UIcon
                  name="i-heroicons-plus"
                  class="w-4 h-4"
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-else
        class="text-center py-20"
      >
        <div class="inline-flex w-20 h-20 rounded-3xl bg-gray-100 dark:bg-gray-800 items-center justify-center mb-4">
          <UIcon
            :name="activeShift$.icon"
            class="w-10 h-10 text-gray-300 dark:text-gray-600"
          />
        </div>
        <p class="text-lg font-bold text-gray-500 dark:text-gray-400">
          No items yet
        </p>
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-1">
          Items will appear here once added from the admin panel.
        </p>
      </div>
    </div>

    <!-- Quick Add / Variant Selection Modal -->
    <UModal v-model:open="isItemModalOpen">
      <template #content>
        <div
          v-if="selectedModalItem"
          class="p-5 space-y-4"
        >
          <div class="flex items-start gap-3">
            <div class="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
              <NuxtImg
                v-if="selectedModalItem.imageUrl"
                :src="selectedModalItem.imageUrl"
                :alt="selectedModalItem.name"
                class="w-full h-full object-cover"
              />
              <div
                v-else
                class="w-full h-full flex items-center justify-center"
              >
                <UIcon
                  :name="activeShift$.icon"
                  class="w-7 h-7 opacity-30"
                  :class="activeShift$.color"
                />
              </div>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="text-base font-bold text-gray-900 dark:text-white leading-snug">
                {{ selectedModalItem.name }}
              </h3>
              <p
                v-if="selectedModalItem.description"
                class="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2"
              >
                {{ selectedModalItem.description }}
              </p>
              <p
                class="text-sm font-black mt-1"
                :style="{ color: activeShift$.accent }"
              >
                ${{ modalUnitPrice.toFixed(2) }}
              </p>
            </div>
            <!-- X Close button -->
            <button
              type="button"
              class="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
              aria-label="Close"
              @click="isItemModalOpen = false"
            >
              <UIcon name="i-heroicons-x-mark" class="w-5 h-5" />
            </button>
          </div>

          <!-- Variant options -->
          <div
            v-if="selectedModalItem.hasVariants && selectedModalItem.variants?.length"
            class="space-y-2"
          >
            <p class="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Select Option / Size
            </p>
            <div class="grid grid-cols-2 gap-2">
              <button
                v-for="variant in selectedModalItem.variants"
                :key="variant.label"
                type="button"
                class="px-3 py-2 rounded-xl border text-left text-xs transition-all cursor-pointer"
                :class="
                  selectedVariant?.label === variant.label
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 font-bold'
                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                "
                @click="selectedVariant = variant"
              >
                <span class="block truncate">{{ variant.label }}</span>
                <span class="text-[11px] opacity-80">${{ Number(variant.price).toFixed(2) }}</span>
              </button>
            </div>
          </div>

          <!-- Note -->
          <div class="space-y-1.5">
            <label class="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Note (សំណូមពរ)
            </label>
            <input
              v-model="modalNote"
              type="text"
              placeholder="e.g. Less sugar, less ice..."
              class="w-full px-3 py-2 text-sm rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
            >
          </div>

          <!-- Quantity + Add Button -->
          <div class="flex items-center justify-between gap-3 pt-1">
            <div class="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
              <button
                type="button"
                class="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 transition-colors cursor-pointer"
                @click="modalQuantity = Math.max(1, modalQuantity - 1)"
              >
                <UIcon
                  name="i-heroicons-minus"
                  class="w-4 h-4"
                />
              </button>
              <span class="w-6 text-center text-sm font-bold">{{ modalQuantity }}</span>
              <button
                type="button"
                class="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 transition-colors cursor-pointer"
                @click="modalQuantity += 1"
              >
                <UIcon
                  name="i-heroicons-plus"
                  class="w-4 h-4"
                />
              </button>
            </div>

            <button
              type="button"
              class="flex-1 py-2.5 px-4 rounded-xl text-sm font-bold text-white shadow-xs transition-all active:scale-95 cursor-pointer"
              :style="{ background: activeShift$.accent }"
              @click="confirmModalAdd"
            >
              Add to Order · ${{ (modalUnitPrice * modalQuantity).toFixed(2) }}
            </button>
          </div>
        </div>
      </template>
    </UModal>
    <!-- Floating Staff Order Bar (Select Table -> Confirm Order -> /order) -->
    <ClientOnly>
      <div
        v-if="isStaff && cartCount > 0"
        class="fixed inset-x-0 z-30 px-3"
        :style="{ bottom: `${64 + telegramBottomInset}px` }"
      >
        <div
          class="container mx-auto max-w-lg rounded-2xl bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-gray-200 dark:border-gray-800 shadow-lg p-2.5 flex items-center justify-between gap-2"
        >
          <div class="min-w-0 pl-1">
            <p class="text-xs font-extrabold text-gray-900 dark:text-white truncate">
              {{ cartCount }} items · ${{ cartSubtotal.toFixed(2) }}
            </p>
            <p class="text-[11px] text-gray-500 dark:text-gray-400 truncate">
              {{ targetTable ? `Table: ${targetTable}` : 'សូមជ្រើសលេខតុមុន Confirm' }}
            </p>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              class="px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1"
              :class="
                targetTable
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300'
                  : 'border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200'
              "
              @click="openTableSelector"
            >
              <UIcon
                name="i-heroicons-squares-2x2"
                class="w-3.5 h-3.5"
              />
              <span>{{ targetTable || 'ជ្រើសតុ' }}</span>
            </button>

            <UButton
              color="primary"
              size="sm"
              :loading="isConfirmingOrder"
              icon="i-heroicons-check-circle"
              @click="confirmStaffOrder"
            >
              Confirm
            </UButton>
          </div>
        </div>
      </div>
    </ClientOnly>

    <!-- Staff Table Selector & Confirm Modal -->
    <UModal v-model:open="isTableModalOpen">
      <template #content>
        <div class="p-5 space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-base font-extrabold text-gray-900 dark:text-white">
                ជ្រើសរើសលេខតុ (Select Table)
              </h3>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                {{ cartCount }} items · ${{ cartSubtotal.toFixed(2) }}
              </p>
            </div>
            <button
              type="button"
              class="p-1 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
              @click="isTableModalOpen = false"
            >
              <UIcon
                name="i-heroicons-x-mark"
                class="w-5 h-5"
              />
            </button>
          </div>

          <!-- Active Occupied Tables -->
          <div
            v-if="activeTables.length > 0"
            class="space-y-1.5"
          >
            <p class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">
              Active Tables (តុកំពុងបើក — ចុចដើម្បីថែមម្ហូប)
            </p>
            <div class="grid grid-cols-2 gap-1.5">
              <button
                v-for="ord in activeTables"
                :key="ord.id"
                type="button"
                class="p-2 rounded-xl border text-left text-xs transition-all cursor-pointer"
                :class="
                  targetTable === ord.tableNumber && targetOrderId === ord.id
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 font-bold'
                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                "
                @click="pickTable(ord.tableNumber, ord.id)"
              >
                <p class="font-bold truncate">
                  {{ ord.tableNumber }}
                </p>
                <p class="text-[11px] opacity-80">
                  #{{ ord.orderNumber }} · ${{ Number(ord.totalAmount).toFixed(2) }}
                </p>
              </button>
            </div>
          </div>

          <!-- Table Presets -->
          <div class="space-y-1.5">
            <p class="text-[11px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
              All Tables (តុទាំងអស់)
            </p>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="preset in tablePresets"
                :key="preset"
                type="button"
                class="px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                :class="
                  targetTable === preset
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                "
                @click="pickTable(preset)"
              >
                {{ preset }}
              </button>
            </div>
          </div>

          <input
            :value="targetTable"
            type="text"
            placeholder="ឬវាយលេខតុផ្សេង (Custom table)..."
            class="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
            @input="pickTable(($event.target as HTMLInputElement).value, '')"
          >

          <input
            v-model="staffOrderNote"
            type="text"
            placeholder="Order note (optional)..."
            class="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
          >

          <UButton
            color="primary"
            size="lg"
            block
            :disabled="!targetTable.trim()"
            :loading="isConfirmingOrder"
            icon="i-heroicons-check-circle"
            @click="confirmStaffOrder"
          >
            {{ targetOrderId ? `Confirm & Add to ${targetTable}` : `Confirm Order (${targetTable || '...'})` }}
          </UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>
