<script setup lang="ts">
import { formatRiel } from '@restaurant-menu/shared'
import type { CreateOrderInput, Order } from '@restaurant-menu/shared'

const {
  cartItems,
  cartCount,
  cartSubtotal,
  cartSubtotalKhr,
  updateQuantity,
  updateItemNote,
  removeFromCart,
  clearCart
} = useCart()
const { telegramDisplayName, telegramUser, hapticImpact, hapticNotify } = useTelegramWebApp()
const { $api } = useApi()
const toast = useToast()

const tablePresets = ['តុ 1', 'តុ 2', 'តុ 3', 'តុ 4', 'តុ 5', 'តុ 6', 'ខ្ចប់']
const selectedTable = ref('តុ 1')
const orderNote = ref('')
const isSubmitting = ref(false)
const placedOrder = ref<Order | null>(null)

function selectTablePreset(preset: string) {
  selectedTable.value = preset
  hapticImpact('light')
}

async function handleSubmitOrder() {
  if (!cartItems.value.length || isSubmitting.value) return

  const tableNumber = selectedTable.value.trim() || 'ខ្ចប់'
  const customerTag = telegramDisplayName.value
    ? `${telegramDisplayName.value}${telegramUser.value?.username ? ` (@${telegramUser.value.username})` : ''}`
    : ''
  const combinedNote = [customerTag ? `Telegram: ${customerTag}` : '', orderNote.value.trim()]
    .filter(Boolean)
    .join(' | ')

  const payload: CreateOrderInput = {
    tableNumber,
    items: cartItems.value.map(item => ({
      menuItemId: item.menuItemId,
      name: item.name,
      variantLabel: item.variantLabel ?? '',
      price: Number(item.price) || 0,
      quantity: item.quantity,
      subtotal: Number((item.price * item.quantity).toFixed(2)),
      note: item.note ?? ''
    })),
    discount: 0,
    paymentMethod: 'cash',
    paymentStatus: 'pending',
    cashierName: customerTag || 'Telegram',
    waiterName: '',
    billedBy: '',
    note: combinedNote
  }

  isSubmitting.value = true
  try {
    const created = await $api<Order>('/api/orders', {
      method: 'POST',
      body: payload
    })
    placedOrder.value = created
    clearCart()
    orderNote.value = ''
    hapticNotify('success')
    toast.add({
      title: `Order #${created.orderNumber} Placed`,
      description: `${created.tableNumber} · $${Number(created.totalAmount).toFixed(2)}`,
      color: 'success',
      icon: 'i-heroicons-check-circle'
    })
  } catch (err: unknown) {
    hapticNotify('error')
    const message = err instanceof Error ? err.message : 'Failed to place order'
    toast.add({
      title: 'Order Failed',
      description: message,
      color: 'error',
      icon: 'i-heroicons-exclamation-triangle'
    })
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="container mx-auto max-w-lg px-4 py-5 space-y-4">
    <!-- Top Page Bar -->
    <div class="flex items-center justify-between gap-3">
      <div>
        <h1 class="text-lg font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
          <UIcon
            name="i-heroicons-shopping-bag"
            class="w-5 h-5 text-primary-600 dark:text-primary-400"
          />
          <span>My Order</span>
        </h1>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          ពិនិត្យមុខម្ហូបដែលអ្នកបានជ្រើសរើស (Add to Cart)
        </p>
      </div>

      <ClientOnly>
        <button
          v-if="cartItems.length > 0"
          type="button"
          class="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 transition-colors cursor-pointer"
          @click="clearCart"
        >
          Clear All
        </button>
      </ClientOnly>
    </div>

    <!-- Order Placed Success Card -->
    <div
      v-if="placedOrder && cartItems.length === 0"
      class="rounded-3xl bg-white dark:bg-gray-900 border border-emerald-200 dark:border-emerald-900/60 p-6 text-center space-y-4 shadow-xs"
    >
      <div class="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center">
        <UIcon
          name="i-heroicons-check-circle"
          class="w-8 h-8 text-emerald-600 dark:text-emerald-400"
        />
      </div>
      <div class="space-y-1">
        <h2 class="text-base font-extrabold text-gray-900 dark:text-white">
          Order #{{ placedOrder.orderNumber }} Sent!
        </h2>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          {{ placedOrder.tableNumber }} · Total ${{ Number(placedOrder.totalAmount).toFixed(2) }} ({{ formatRiel(placedOrder.totalAmount) }} ៛)
        </p>
      </div>
      <UButton
        to="/"
        color="primary"
        block
        @click="placedOrder = null"
      >
        Order More Items
      </UButton>
    </div>

    <ClientOnly>
      <!-- Empty Cart State -->
      <div
        v-if="cartItems.length === 0 && !placedOrder"
        class="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-8 text-center space-y-4 shadow-xs"
      >
        <div class="mx-auto w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
          <UIcon
            name="i-heroicons-shopping-bag"
            class="w-8 h-8 text-gray-400"
          />
        </div>
        <div class="space-y-1">
          <h2 class="text-base font-bold text-gray-900 dark:text-white">
            Your order is empty
          </h2>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            ជ្រើសរើសមុខម្ហូប ឬភេសជ្ជៈពីទំព័រមុខដើម្បីបន្ថែមចូលកន្ត្រក។
          </p>
        </div>
        <UButton
          to="/"
          color="primary"
          icon="i-heroicons-squares-2x2"
        >
          Browse Menu
        </UButton>
      </div>

      <!-- Cart Items & Checkout -->
      <template v-else-if="cartItems.length > 0">
        <!-- Items List -->
        <div class="space-y-2.5">
          <div
            v-for="(item, idx) in cartItems"
            :key="`${item.menuItemId}-${item.variantLabel}-${idx}`"
            class="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-3 shadow-xs space-y-2"
          >
            <div class="flex items-start gap-3">
              <div class="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                <NuxtImg
                  v-if="item.imageUrl"
                  :src="item.imageUrl"
                  :alt="item.name"
                  class="w-full h-full object-cover"
                />
                <div
                  v-else
                  class="w-full h-full flex items-center justify-center"
                >
                  <UIcon
                    name="i-heroicons-photo"
                    class="w-6 h-6 text-gray-300 dark:text-gray-600"
                  />
                </div>
              </div>

              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <p class="text-sm font-bold text-gray-900 dark:text-white leading-snug line-clamp-2">
                      {{ item.name }}
                    </p>
                    <p
                      v-if="item.variantLabel"
                      class="text-[11px] font-semibold text-primary-600 dark:text-primary-400 mt-0.5"
                    >
                      {{ item.variantLabel }}
                    </p>
                  </div>
                  <button
                    type="button"
                    class="p-1 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
                    aria-label="Remove item"
                    @click="removeFromCart(idx)"
                  >
                    <UIcon
                      name="i-heroicons-trash"
                      class="w-4 h-4"
                    />
                  </button>
                </div>

                <div class="flex items-center justify-between gap-2 mt-2">
                  <span class="text-sm font-black text-gray-900 dark:text-white">
                    ${{ (item.price * item.quantity).toFixed(2) }}
                  </span>

                  <div class="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 rounded-xl p-0.5">
                    <button
                      type="button"
                      class="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 transition-colors cursor-pointer"
                      aria-label="Decrease quantity"
                      @click="updateQuantity(idx, item.quantity - 1)"
                    >
                      <UIcon
                        name="i-heroicons-minus"
                        class="w-3.5 h-3.5"
                      />
                    </button>
                    <span class="w-5 text-center text-xs font-bold">{{ item.quantity }}</span>
                    <button
                      type="button"
                      class="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 transition-colors cursor-pointer"
                      aria-label="Increase quantity"
                      @click="updateQuantity(idx, item.quantity + 1)"
                    >
                      <UIcon
                        name="i-heroicons-plus"
                        class="w-3.5 h-3.5"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <input
              :value="item.note"
              type="text"
              placeholder="Note for this item (e.g. less ice, less sugar)..."
              class="w-full px-3 py-1.5 text-xs rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
              @input="updateItemNote(idx, ($event.target as HTMLInputElement).value)"
            >
          </div>
        </div>

        <!-- Table & Note Card -->
        <div class="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 space-y-3 shadow-xs">
          <div class="space-y-2">
            <label class="text-xs font-bold text-gray-700 dark:text-gray-300 block">
              Table / Pickup (ជ្រើសតុ ឬ ខ្ចប់)
            </label>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="preset in tablePresets"
                :key="preset"
                type="button"
                class="px-3 py-1 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                :class="
                  selectedTable === preset
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                "
                @click="selectTablePreset(preset)"
              >
                {{ preset }}
              </button>
            </div>
            <input
              v-model="selectedTable"
              type="text"
              placeholder="Or enter table / name..."
              class="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
            >
          </div>

          <div class="space-y-1.5">
            <label class="text-xs font-bold text-gray-700 dark:text-gray-300 block">
              Order Note (សំណូមពរបន្ថែម)
            </label>
            <textarea
              v-model="orderNote"
              rows="2"
              placeholder="Optional note for kitchen / cashier..."
              class="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <!-- Summary & Submit -->
        <div class="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 space-y-3 shadow-xs">
          <div class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Items ({{ cartCount }})</span>
            <span>{{ selectedTable || 'ខ្ចប់' }}</span>
          </div>
          <div class="flex items-baseline justify-between">
            <span class="text-sm font-bold text-gray-900 dark:text-white">Total</span>
            <div class="text-right">
              <p class="text-lg font-black text-primary-600 dark:text-primary-400">
                ${{ cartSubtotal.toFixed(2) }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                {{ cartSubtotalKhr.toLocaleString('en-US') }} ៛
              </p>
            </div>
          </div>

          <UButton
            color="primary"
            size="lg"
            block
            :loading="isSubmitting"
            icon="i-heroicons-paper-airplane"
            @click="handleSubmitOrder"
          >
            Place Order
          </UButton>
        </div>
      </template>
    </ClientOnly>
  </div>
</template>
