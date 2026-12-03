<script setup lang="ts">
import { formatRiel } from '@restaurant-menu/shared'
import type {
  Order,
  PaymentMethodConfig,
  TelegramRequestOrderInput,
  TelegramStaffOrderInput,
  TelegramStaffOrderResult,
  TelegramStaffPayInput,
  TelegramStaffPayResult
} from '@restaurant-menu/shared'

const {
  cartItems,
  cartCount,
  cartSubtotal,
  cartSubtotalKhr,
  targetTable,
  targetOrderId,
  updateQuantity,
  updateItemNote,
  removeFromCart,
  clearCart,
  setOrderTarget,
  clearOrderTarget
} = useCart()
const {
  telegramInitData,
  isStaff,
  staffProfile,
  hapticImpact,
  hapticNotify
} = useTelegramWebApp()
const { user, isLoggedIn } = useAuth()
const { $api } = useApi()
const toast = useToast()

// A user can act as staff if:
// 1. They are inside the Telegram Mini App AND verified as staff, OR
// 2. They logged in via web (widget or email) with admin/super_admin role
const isStaffMode = computed(() =>
  isStaff.value || (isLoggedIn.value && (user.value?.role === 'admin' || user.value?.role === 'super_admin'))
)

// Display name for staff badge: prefer Telegram staffProfile name, fallback to auth user name
const staffDisplayName = computed(() =>
  staffProfile.value?.name ?? user.value?.name ?? ''
)
const staffDisplayRole = computed(() =>
  staffProfile.value?.role ?? user.value?.role ?? ''
)

// Staff Mode: All active table orders + optional pending cart
type StaffOrderMode = 'new' | 'existing'
const staffOrderMode = ref<StaffOrderMode>('new')
const activeOrders = ref<Order[]>([])
const isLoadingActiveOrders = ref(false)
const selectedExistingOrderId = ref<string>('')
const activePaymentMethods = ref<PaymentMethodConfig[]>([])

// Staff Payment Confirmation Modal State
const isPayModalOpen = ref(false)
const selectedPayOrder = ref<Order | null>(null)
const selectedPayMethodCode = ref('')
const payAmountInput = ref<number>(0)
const payNote = ref('')
const isPayingOrder = ref(false)

const selectedPayMethod = computed(() =>
  activePaymentMethods.value.find(m => m.code === selectedPayMethodCode.value) ?? null
)

const payAmountDiff = computed(() => {
  if (!selectedPayOrder.value) return 0
  return Number((Number(payAmountInput.value || 0) - Number(selectedPayOrder.value.totalAmount || 0)).toFixed(2))
})

const tablePresets = ['តុ 1', 'តុ 2', 'តុ 3', 'តុ 4', 'តុ 5', 'តុ 6', 'ខ្ចប់']
const selectedTable = ref(targetTable.value || 'តុ 1')
const customerTable = ref('')
const orderNote = ref('')
const isSubmitting = ref(false)
const customerRequestStatus = ref<{ sent: boolean, message: string } | null>(null)

async function fetchActiveTables() {
  if (!isStaffMode.value) return
  isLoadingActiveOrders.value = true
  try {
    const rows = await $api<Order[]>('/api/orders/active')
    activeOrders.value = rows ?? []
    if (targetOrderId.value) {
      staffOrderMode.value = 'existing'
      selectedExistingOrderId.value = targetOrderId.value
    } else if (!selectedExistingOrderId.value && activeOrders.value.length > 0) {
      selectedExistingOrderId.value = activeOrders.value[0]?.id ?? ''
    }
  } catch {
    activeOrders.value = []
  } finally {
    isLoadingActiveOrders.value = false
  }
}

async function fetchPaymentMethods() {
  if (!isStaffMode.value) return
  try {
    const methods = await $api<PaymentMethodConfig[]>('/api/payment-methods/active')
    activePaymentMethods.value = methods ?? []
  } catch {
    activePaymentMethods.value = []
  }
}

watch(
  isStaffMode,
  (staffActive) => {
    if (staffActive && import.meta.client) {
      fetchActiveTables()
      fetchPaymentMethods()
    }
  },
  { immediate: true }
)

onMounted(() => {
  if (isStaffMode.value) {
    fetchActiveTables()
    fetchPaymentMethods()
  }
})

function selectTablePreset(preset: string) {
  selectedTable.value = preset
  hapticImpact('light')
}

async function handleAddMoreToTable(ord: Order) {
  hapticImpact('light')
  setOrderTarget(ord.tableNumber, ord.id)
  await navigateTo('/')
}

async function handleStartNewTableOrder() {
  hapticImpact('light')
  clearOrderTarget()
  await navigateTo('/')
}

function openPayModal(ord: Order) {
  if (ord.paymentStatus !== 'billed') {
    hapticNotify('warning')
    toast.add({
      title: 'មិនទាន់អាចទូទាត់បានទេ',
      description: 'Cashier មិនទាន់ Confirm គិតលុយ (ចេញបុង) នៅឡើយទេ។ សូមរង់ចាំ Cashier ចេញបុងជាមុនសិន។',
      color: 'warning',
      icon: 'i-heroicons-exclamation-triangle'
    })
    return
  }
  hapticImpact('light')
  selectedPayOrder.value = ord
  payAmountInput.value = Number(ord.totalAmount || 0)
  payNote.value = ''

  const matched = activePaymentMethods.value.find(m => m.code === ord.paymentMethod)
  selectedPayMethodCode.value = matched?.code ?? activePaymentMethods.value[0]?.code ?? 'cash'
  isPayModalOpen.value = true
}

async function handleConfirmStaffPayment() {
  if (!selectedPayOrder.value || isPayingOrder.value || !isStaffMode.value) return

  if (selectedPayOrder.value.paymentStatus !== 'billed') {
    toast.add({
      title: 'មិនទាន់អាចទូទាត់បានទេ',
      description: 'Cashier មិនទាន់ Confirm គិតលុយ (ចេញបុង) នៅឡើយទេ។',
      color: 'warning',
      icon: 'i-heroicons-exclamation-triangle'
    })
    isPayModalOpen.value = false
    return
  }

  const paidAmount = Number(payAmountInput.value)
  if (!Number.isFinite(paidAmount) || paidAmount < 0) {
    toast.add({ title: 'ចំនួនទឹកប្រាក់មិនត្រឹមត្រូវ', description: 'សូមបញ្ចូលចំនួនទឹកប្រាក់ដែលបានទទួលឱ្យបានត្រឹមត្រូវ។', color: 'warning', icon: 'i-heroicons-exclamation-circle' })
    return
  }

  const methodCode = selectedPayMethodCode.value.trim() || 'cash'
  const methodName = selectedPayMethod.value?.name ?? methodCode

  isPayingOrder.value = true
  try {
    // ── Telegram Mini App path ──────────────────────────────────────
    if (isStaff.value && telegramInitData.value) {
      const payload: TelegramStaffPayInput = {
        initData: telegramInitData.value,
        orderId: selectedPayOrder.value.id,
        paymentMethod: methodCode,
        paymentMethodName: methodName,
        paidAmount,
        note: payNote.value.trim()
      }
      const res = await $api<TelegramStaffPayResult>('/api/telegram/staff-pay', { method: 'POST', body: payload })
      hapticNotify('success')
      isPayModalOpen.value = false
      selectedPayOrder.value = null
      toast.add({
        title: res.telegramAlert && !res.telegramAlert.sent
          ? `ផ្ញើដំណឹង Order #${res.orderNumber} ទៅ Telegram មិនជោគជ័យ`
          : `បានផ្ញើដំណឹងទូទាត់ Order #${res.orderNumber} ទៅ Telegram`,
        description: res.telegramAlert && !res.telegramAlert.sent
          ? (res.telegramAlert.error || '')
          : `${res.tableNumber} · ${res.paymentMethodName} · $${Number(res.paidAmount).toFixed(2)} · រង់ចាំ Cashier បិទបុង`,
        color: res.telegramAlert && !res.telegramAlert.sent ? 'warning' : 'success',
        icon: 'i-heroicons-paper-airplane'
      })

    // ── Web login path: do not close order here; Cashier closes in POS ──
    } else {
      hapticNotify('warning')
      toast.add({
        title: 'ត្រូវការ Telegram Mini App',
        description: 'ការផ្ញើដំណឹងទូទាត់ទៅ Telegram ដំណើរការតាម Telegram Mini App ប៉ុណ្ណោះ។ សម្រាប់ Cashier សូមបិទបុងនៅក្នុង POS។',
        color: 'warning',
        icon: 'i-heroicons-exclamation-triangle'
      })
      return
    }

    await fetchActiveTables()
  } catch (err: unknown) {
    hapticNotify('error')
    toast.add({ title: 'ការបញ្ជាក់បង់ប្រាក់បរាជ័យ', description: err instanceof Error ? err.message : 'Failed to confirm payment', color: 'error', icon: 'i-heroicons-exclamation-triangle' })
  } finally {
    isPayingOrder.value = false
  }
}

async function handleStaffSubmitOrder() {
  if (!cartItems.value.length || isSubmitting.value || !isStaffMode.value) return

  if (staffOrderMode.value === 'existing' && !selectedExistingOrderId.value) {
    toast.add({ title: 'Select Table', description: 'Please select an active table to add items.', color: 'warning', icon: 'i-heroicons-exclamation-circle' })
    return
  }

  const targetExisting = activeOrders.value.find(o => o.id === selectedExistingOrderId.value)
  const tableNumber = staffOrderMode.value === 'existing'
    ? (targetExisting?.tableNumber || selectedTable.value.trim() || 'ខ្ចប់')
    : (selectedTable.value.trim() || 'ខ្ចប់')

  const orderItems = cartItems.value.map(item => ({
    menuItemId: item.menuItemId,
    name: item.name,
    variantLabel: item.variantLabel ?? '',
    price: Number(item.price) || 0,
    quantity: item.quantity,
    subtotal: Number((item.price * item.quantity).toFixed(2)),
    note: item.note ?? ''
  }))

  isSubmitting.value = true
  try {
    // ── Telegram Mini App path: HMAC-verified staff endpoint ──────────
    if (isStaff.value && telegramInitData.value) {
      const payload: TelegramStaffOrderInput = {
        initData: telegramInitData.value,
        existingOrderId: staffOrderMode.value === 'existing' ? selectedExistingOrderId.value : undefined,
        tableNumber,
        items: orderItems,
        note: orderNote.value.trim()
      }
      const saved = await $api<TelegramStaffOrderResult>('/api/telegram/staff-order', { method: 'POST', body: payload })
      clearCart(); clearOrderTarget(); orderNote.value = ''
      hapticNotify('success')
      toast.add({
        title: saved.telegramAlert && !saved.telegramAlert.sent
          ? `POS Order #${saved.orderNumber} Saved (Telegram Not Sent)`
          : `POS Order #${saved.orderNumber} Saved`,
        description: saved.telegramAlert && !saved.telegramAlert.sent
          ? (saved.telegramAlert.error || 'Check Telegram settings in /admin/settings')
          : `${saved.tableNumber} · Waiter: ${staffProfile.value?.name ?? ''}`,
        color: saved.telegramAlert && !saved.telegramAlert.sent ? 'warning' : 'success',
        icon: 'i-heroicons-check-circle'
      })

    // ── Web login path: direct /api/orders (no initData needed) ──────
    } else {
      const subtotal = Number(orderItems.reduce((s, i) => s + i.subtotal, 0).toFixed(2))

      if (staffOrderMode.value === 'existing' && selectedExistingOrderId.value && targetExisting) {
        // Merge into existing order via PUT
        const mergedItems = [...targetExisting.items]
        for (const incoming of orderItems) {
          const found = mergedItems.find(
            m => m.menuItemId === incoming.menuItemId && m.variantLabel === incoming.variantLabel
          )
          if (found) { found.quantity += incoming.quantity; found.subtotal = Number((found.price * found.quantity).toFixed(2)) }
          else mergedItems.push(incoming)
        }
        const mergedSubtotal = Number(mergedItems.reduce((s, i) => s + i.subtotal, 0).toFixed(2))
        const saved = await $api<Order>(`/api/orders/${selectedExistingOrderId.value}`, {
          method: 'PUT',
          body: { items: mergedItems, tableNumber: targetExisting.tableNumber, waiterName: staffDisplayName.value, note: orderNote.value.trim() || targetExisting.note }
        })
        clearCart(); clearOrderTarget(); orderNote.value = ''
        toast.add({ title: `Order #${saved.orderNumber} Updated`, description: `${saved.tableNumber} · $${mergedSubtotal.toFixed(2)}`, color: 'success', icon: 'i-heroicons-check-circle' })
      } else {
        // Create new order via POST
        const saved = await $api<Order>('/api/orders', {
          method: 'POST',
          body: { tableNumber, items: orderItems, discount: 0, paymentMethod: 'cash', paymentStatus: 'pending', cashierName: staffDisplayName.value, waiterName: staffDisplayName.value, note: orderNote.value.trim() }
        })
        clearCart(); clearOrderTarget(); orderNote.value = ''
        toast.add({ title: `Order #${saved.orderNumber} Created`, description: `${saved.tableNumber} · $${subtotal.toFixed(2)}`, color: 'success', icon: 'i-heroicons-check-circle' })
      }
    }

    await fetchActiveTables()
  } catch (err: unknown) {
    hapticNotify('error')
    toast.add({ title: 'Order Failed', description: err instanceof Error ? err.message : 'Failed to save order', color: 'error', icon: 'i-heroicons-exclamation-triangle' })
  } finally {
    isSubmitting.value = false
  }
}

async function handleCustomerRequestStaff() {
  if (!cartItems.value.length || isSubmitting.value) return

  const payload: TelegramRequestOrderInput = {
    initData: telegramInitData.value,
    tableNumber: customerTable.value.trim(),
    items: cartItems.value.map(item => ({
      menuItemId: item.menuItemId,
      name: item.name,
      variantLabel: item.variantLabel ?? '',
      price: Number(item.price) || 0,
      quantity: item.quantity,
      subtotal: Number((item.price * item.quantity).toFixed(2)),
      note: item.note ?? ''
    })),
    note: orderNote.value.trim()
  }

  isSubmitting.value = true
  try {
    const res = await $api<{ sent: boolean, message: string }>('/api/telegram/request-order', {
      method: 'POST',
      body: payload
    })
    customerRequestStatus.value = res
    hapticNotify('success')
    toast.add({
      title: res.sent ? 'Request Sent to Staff' : 'Cart Ready',
      description: res.message,
      color: 'success',
      icon: 'i-heroicons-bell-alert'
    })
  } catch (err: unknown) {
    hapticNotify('error')
    const message = err instanceof Error ? err.message : 'Failed to send request'
    toast.add({
      title: 'Request Error',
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
  <div class="container mx-auto max-w-lg px-4 py-5 space-y-5">
    <!-- Top Page Bar -->
    <div class="flex items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 flex-wrap">
          <h1 class="text-lg font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <UIcon
              name="i-heroicons-shopping-bag"
              class="w-5 h-5 text-primary-600 dark:text-primary-400"
            />
            <span>{{ isStaffMode ? 'Table Orders' : 'My Cart' }}</span>
          </h1>
          <ClientOnly>
            <span
              v-if="isStaffMode && (staffProfile || user)"
              class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
            >
              {{ staffDisplayName }} · {{ staffDisplayRole }}
            </span>
          </ClientOnly>
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-400">
          {{
            isStaffMode
              ? 'រាល់តុដែលបាន Order ទាំងអស់ (All Active Tables)'
              : 'ពិនិត្យបញ្ជីមុខម្ហូប និងតម្លៃសរុបដែលអ្នកបានរើស (Add to Cart)'
          }}
        </p>
      </div>

      <ClientOnly>
        <div class="flex items-center gap-1.5 shrink-0">
          <UButton
            v-if="isStaffMode"
            color="neutral"
            variant="outline"
            size="xs"
            :loading="isLoadingActiveOrders"
            icon="i-heroicons-arrow-path"
            @click="fetchActiveTables"
          >
            Refresh
          </UButton>
          <button
            v-if="cartItems.length > 0"
            type="button"
            class="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 transition-colors cursor-pointer"
            @click="clearCart"
          >
            Clear Cart
          </button>
        </div>
      </ClientOnly>
    </div>

    <ClientOnly>
      <!-- ══════ STAFF: PENDING CART CONFIRMATION (if items in cart) ══════ -->
      <div
        v-if="isStaffMode && cartItems.length > 0"
        class="space-y-3"
      >
        <div class="flex items-center justify-between">
          <h2 class="text-xs font-extrabold uppercase tracking-wide text-primary-600 dark:text-primary-400">
            Pending Items to Confirm ({{ cartCount }})
          </h2>
        </div>

        <div class="space-y-2">
          <div
            v-for="(item, idx) in cartItems"
            :key="`${item.menuItemId}-${item.variantLabel}-${idx}`"
            class="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-3 shadow-xs space-y-2"
          >
            <div class="flex items-start gap-3">
              <div class="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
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
                    class="w-5 h-5 text-gray-300 dark:text-gray-600"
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
                      class="text-[11px] font-semibold text-primary-600 dark:text-primary-400"
                    >
                      {{ item.variantLabel }}
                    </p>
                  </div>
                  <button
                    type="button"
                    class="p-1 rounded-lg text-gray-400 hover:text-rose-500 cursor-pointer shrink-0"
                    @click="removeFromCart(idx)"
                  >
                    <UIcon
                      name="i-heroicons-trash"
                      class="w-4 h-4"
                    />
                  </button>
                </div>

                <div class="flex items-center justify-between gap-2 mt-1.5">
                  <span class="text-sm font-black text-gray-900 dark:text-white">
                    ${{ (item.price * item.quantity).toFixed(2) }}
                  </span>
                  <div class="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 rounded-xl p-0.5">
                    <button
                      type="button"
                      class="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 cursor-pointer"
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
                      class="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 cursor-pointer"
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
              placeholder="Note for this item..."
              class="w-full px-3 py-1.5 text-xs rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
              @input="updateItemNote(idx, ($event.target as HTMLInputElement).value)"
            >
          </div>
        </div>

        <!-- Table Picker + Confirm -->
        <div class="rounded-2xl bg-white dark:bg-gray-900 border border-emerald-200 dark:border-emerald-900/60 p-4 space-y-3 shadow-xs">
          <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-gray-100 dark:bg-gray-800">
            <button
              type="button"
              class="py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer"
              :class="
                staffOrderMode === 'new'
                  ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-xs'
                  : 'text-gray-500 dark:text-gray-400'
              "
              @click="staffOrderMode = 'new'"
            >
              New Table (តុថ្មី)
            </button>
            <button
              type="button"
              class="py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer"
              :class="
                staffOrderMode === 'existing'
                  ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-xs'
                  : 'text-gray-500 dark:text-gray-400'
              "
              @click="staffOrderMode = 'existing'; fetchActiveTables()"
            >
              Active Table ({{ activeOrders.length }})
            </button>
          </div>

          <div
            v-if="staffOrderMode === 'new'"
            class="space-y-2"
          >
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="preset in tablePresets"
                :key="preset"
                type="button"
                class="px-3 py-1 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                :class="
                  selectedTable === preset
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                "
                @click="selectTablePreset(preset)"
              >
                {{ preset }}
              </button>
            </div>
            <input
              v-model="selectedTable"
              type="text"
              placeholder="Or enter custom table..."
              class="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
            >
          </div>

          <div
            v-else
            class="grid grid-cols-2 gap-2"
          >
            <button
              v-for="ord in activeOrders"
              :key="ord.id"
              type="button"
              class="p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer"
              :class="
                selectedExistingOrderId === ord.id
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 font-bold'
                  : 'border-gray-200 dark:border-gray-700'
              "
              @click="selectedExistingOrderId = ord.id"
            >
              <p class="font-bold truncate">
                {{ ord.tableNumber }}
              </p>
              <p class="text-[11px] opacity-80">
                #{{ ord.orderNumber }} · ${{ Number(ord.totalAmount).toFixed(2) }}
              </p>
            </button>
          </div>

          <UButton
            color="primary"
            size="lg"
            block
            :loading="isSubmitting"
            icon="i-heroicons-check-circle"
            @click="handleStaffSubmitOrder"
          >
            Confirm Order · ${{ cartSubtotal.toFixed(2) }}
          </UButton>
        </div>
      </div>

      <!-- ══════ STAFF: ALL ACTIVE TABLES BOARD (Visible to ALL Staff) ══════ -->
      <div
        v-if="isStaffMode"
        class="space-y-3"
      >
        <div class="flex items-center justify-between">
          <h2 class="text-xs font-extrabold uppercase tracking-wide text-gray-600 dark:text-gray-400">
            Active Tables ({{ activeOrders.length }})
          </h2>
          <UButton
            size="xs"
            color="primary"
            variant="soft"
            icon="i-heroicons-plus"
            @click="handleStartNewTableOrder"
          >
            New Order
          </UButton>
        </div>

        <div
          v-if="isLoadingActiveOrders && activeOrders.length === 0"
          class="space-y-2.5"
        >
          <div
            v-for="i in 3"
            :key="i"
            class="h-28 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse"
          />
        </div>

        <div
          v-else-if="activeOrders.length === 0"
          class="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-8 text-center space-y-3 shadow-xs"
        >
          <div class="mx-auto w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <UIcon
              name="i-heroicons-clipboard-document-list"
              class="w-7 h-7 text-gray-400"
            />
          </div>
          <div class="space-y-1">
            <p class="text-sm font-bold text-gray-900 dark:text-white">
              មិនទាន់មានតុដែលបាន Order នៅឡើយទេ
            </p>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              ជ្រើសរើសមុខម្ហូបនៅទំព័រមុខ រួចជ្រើសលេខតុ និង Confirm Order។
            </p>
          </div>
          <UButton
            color="primary"
            icon="i-heroicons-squares-2x2"
            @click="handleStartNewTableOrder"
          >
            Browse Menu
          </UButton>
        </div>

        <div
          v-else
          class="space-y-3"
        >
          <div
            v-for="ord in activeOrders"
            :key="ord.id"
            class="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 shadow-xs space-y-3"
          >
            <!-- Table Header -->
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-base font-black text-gray-900 dark:text-white">
                    {{ ord.tableNumber }}
                  </span>
                  <span class="text-xs font-mono text-gray-500 dark:text-gray-400">
                    #{{ ord.orderNumber }}
                  </span>
                  <span
                    class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
                    :class="
                      ord.paymentStatus === 'billed'
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    "
                  >
                    {{ ord.paymentStatus }}
                  </span>
                </div>
                <p
                  v-if="ord.waiterName || ord.cashierName"
                  class="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5"
                >
                  Staff: <span class="font-semibold">{{ ord.waiterName || ord.cashierName }}</span>
                </p>
              </div>

              <div class="text-right shrink-0">
                <p class="text-base font-black text-primary-600 dark:text-primary-400">
                  ${{ Number(ord.totalAmount).toFixed(2) }}
                </p>
                <p class="text-[11px] text-gray-500 dark:text-gray-400">
                  {{ formatRiel(ord.totalAmount) }} ៛
                </p>
              </div>
            </div>

            <!-- Ordered Items -->
            <div class="divide-y divide-gray-100 dark:divide-gray-800 border-t border-gray-100 dark:border-gray-800 pt-2 text-xs">
              <div
                v-for="(item, i) in ord.items"
                :key="`${ord.id}-item-${i}`"
                class="py-1.5 flex items-start justify-between gap-2"
              >
                <div class="min-w-0">
                  <p class="font-semibold text-gray-800 dark:text-gray-200">
                    {{ item.name }}
                    <span
                      v-if="item.variantLabel"
                      class="text-primary-600 dark:text-primary-400"
                    >
                      ({{ item.variantLabel }})
                    </span>
                    <span class="font-bold text-gray-900 dark:text-white"> ×{{ item.quantity }}</span>
                  </p>
                  <p
                    v-if="item.note"
                    class="text-[11px] text-amber-600 dark:text-amber-400"
                  >
                    Note: {{ item.note }}
                  </p>
                </div>
                <span class="font-bold text-gray-700 dark:text-gray-300 shrink-0">
                  ${{ Number(item.subtotal).toFixed(2) }}
                </span>
              </div>
            </div>

            <p
              v-if="ord.note"
              class="text-[11px] px-2.5 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800/70 text-gray-600 dark:text-gray-300"
            >
              📝 {{ ord.note }}
            </p>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span
                v-if="ord.paymentStatus !== 'billed'"
                class="text-[11px] font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1"
              >
                <UIcon name="i-heroicons-clock" class="w-3.5 h-3.5 shrink-0" />
                រង់ចាំ Cashier ចេញបុងសិន
              </span>
              <span
                v-else-if="ord.billedBy"
                class="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1"
              >
                <UIcon name="i-heroicons-check-badge" class="w-3.5 h-3.5 shrink-0" />
                អ្នកចេញបុង: {{ ord.billedBy }}
              </span>
              <span v-else />

              <div class="flex items-center gap-2 ml-auto">
                <UButton
                  size="xs"
                  color="primary"
                  variant="soft"
                  icon="i-heroicons-plus"
                  @click="handleAddMoreToTable(ord)"
                >
                  ថែមម្ហូបចូល {{ ord.tableNumber }}
                </UButton>
                <UButton
                  size="xs"
                  :color="ord.paymentStatus === 'billed' ? 'success' : 'neutral'"
                  :variant="ord.paymentStatus === 'billed' ? 'solid' : 'soft'"
                  icon="i-heroicons-banknotes"
                  :disabled="ord.paymentStatus !== 'billed'"
                  @click="openPayModal(ord)"
                >
                  ទូទាត់ប្រាក់
                </UButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ══════ CUSTOMER: EMPTY CART ══════ -->
      <div
        v-else-if="cartItems.length === 0"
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
            Your cart is empty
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

      <!-- ══════ CUSTOMER: CART ITEMS & CALL STAFF ══════ -->
      <template v-else>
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

        <div class="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 space-y-3 shadow-xs">
          <div class="flex items-start gap-2.5 p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50">
            <UIcon
              name="i-heroicons-information-circle"
              class="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5"
            />
            <p class="text-xs text-sky-800 dark:text-sky-200 leading-relaxed">
              សូមបង្ហាញបញ្ជីមុខម្ហូបនេះទៅកាន់បុគ្គលិកបម្រើការងារ ឬបញ្ចូលលេខតុហើយចុច <strong>Call Staff</strong> ដើម្បីឱ្យបុគ្គលិកបញ្ជូនចូលប្រព័ន្ធ।
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              v-model="customerTable"
              type="text"
              placeholder="Table No. (optional, e.g. តុ 2)"
              class="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
            >
            <input
              v-model="orderNote"
              type="text"
              placeholder="Note for staff (optional)..."
              class="w-full px-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 focus:outline-hidden focus:ring-2 focus:ring-primary-500"
            >
          </div>

          <div class="flex items-baseline justify-between pt-1">
            <span class="text-sm font-bold text-gray-900 dark:text-white">
              Estimated Total ({{ cartCount }} items)
            </span>
            <div class="text-right">
              <p class="text-lg font-black text-primary-600 dark:text-primary-400">
                ${{ cartSubtotal.toFixed(2) }}
              </p>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                {{ cartSubtotalKhr.toLocaleString('en-US') }} ៛
              </p>
            </div>
          </div>

          <div
            v-if="customerRequestStatus"
            class="text-xs text-center font-semibold px-3 py-2 rounded-xl"
            :class="
              customerRequestStatus.sent
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
            "
          >
            {{ customerRequestStatus.message }}
          </div>

          <UButton
            color="primary"
            variant="soft"
            size="lg"
            block
            :loading="isSubmitting"
            icon="i-heroicons-bell-alert"
            @click="handleCustomerRequestStaff"
          >
            Call Staff with This Cart
          </UButton>
        </div>
      </template>
    </ClientOnly>

    <!-- ══════ STAFF PAYMENT CONFIRMATION MODAL ══════ -->
    <UModal v-model:open="isPayModalOpen">
      <template #content>
        <div
          v-if="selectedPayOrder"
          class="p-5 space-y-4"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                <UIcon
                  name="i-heroicons-banknotes"
                  class="w-5 h-5 text-emerald-600 dark:text-emerald-400"
                />
                បញ្ជាក់ការទូទាត់ប្រាក់
              </h3>
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {{ selectedPayOrder.tableNumber }} · Order #{{ selectedPayOrder.orderNumber }}
              </p>
            </div>
            <div class="text-right">
              <p class="text-base font-black text-primary-600 dark:text-primary-400">
                ${{ Number(selectedPayOrder.totalAmount).toFixed(2) }}
              </p>
              <p class="text-[11px] text-gray-500 dark:text-gray-400">
                {{ formatRiel(selectedPayOrder.totalAmount) }} ៛
              </p>
            </div>
          </div>

          <!-- Payment Method Selection -->
          <div class="space-y-2">
            <label class="block text-xs font-bold text-gray-700 dark:text-gray-300">
              ភ្ញៀវបង់លុយតាមណា?
            </label>
            <div
              v-if="activePaymentMethods.length > 0"
              class="grid grid-cols-2 gap-2"
            >
              <button
                v-for="method in activePaymentMethods"
                :key="method.id"
                type="button"
                class="px-3 py-2.5 rounded-xl border text-left transition-all"
                :class="
                  selectedPayMethodCode === method.code
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-500 ring-1 ring-emerald-500/40'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:border-gray-300'
                "
                @click="selectedPayMethodCode = method.code; hapticImpact('light')"
              >
                <p class="text-xs font-bold truncate">
                  {{ method.name }}
                </p>
                <p
                  v-if="method.accountNumber"
                  class="text-[10px] text-gray-500 dark:text-gray-400 truncate mt-0.5"
                >
                  {{ method.accountNumber }}
                </p>
              </button>
            </div>
            <UInput
              v-else
              v-model="selectedPayMethodCode"
              size="sm"
              placeholder="ឧទាហរណ៍: cash, aba, acleda"
            />
          </div>

          <!-- Selected Payment Account Info (if any) -->
          <div
            v-if="selectedPayMethod && (selectedPayMethod.accountName || selectedPayMethod.accountNumber)"
            class="rounded-xl bg-gray-50 dark:bg-gray-800/70 px-3 py-2 text-xs text-gray-600 dark:text-gray-300 space-y-0.5"
          >
            <p v-if="selectedPayMethod.accountName">
              ឈ្មោះគណនី: <span class="font-bold">{{ selectedPayMethod.accountName }}</span>
            </p>
            <p v-if="selectedPayMethod.accountNumber">
              លេខគណនី: <span class="font-mono font-bold">{{ selectedPayMethod.accountNumber }}</span>
            </p>
          </div>

          <!-- Amount Paid Input -->
          <div class="space-y-1.5">
            <label class="block text-xs font-bold text-gray-700 dark:text-gray-300">
              ចំនួនទឹកប្រាក់បានបង់ (USD)
            </label>
            <UInput
              v-model.number="payAmountInput"
              type="number"
              step="0.01"
              min="0"
              size="lg"
              placeholder="0.00"
            />
            <div class="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
              <span>គិតជាប្រាក់រៀល: <strong class="text-gray-800 dark:text-gray-200">{{ formatRiel(payAmountInput || 0) }} ៛</strong></span>
              <span
                v-if="payAmountDiff > 0"
                class="font-semibold text-emerald-600 dark:text-emerald-400"
              >
                លើស / អាប់: ${{ payAmountDiff.toFixed(2) }}
              </span>
              <span
                v-else-if="payAmountDiff < 0"
                class="font-semibold text-amber-600 dark:text-amber-400"
              >
                ខ្វះ: ${{ Math.abs(payAmountDiff).toFixed(2) }}
              </span>
            </div>
          </div>

          <!-- Optional Note -->
          <div class="space-y-1.5">
            <label class="block text-xs font-bold text-gray-700 dark:text-gray-300">
              ចំណាំបន្ថែម (Optional)
            </label>
            <UInput
              v-model="payNote"
              size="sm"
              placeholder="ឧទាហរណ៍: បាញ់ចូល ABA រួចរាល់..."
            />
          </div>

          <!-- Actions -->
          <div class="flex items-center justify-end gap-2 pt-2">
            <UButton
              color="neutral"
              variant="ghost"
              :disabled="isPayingOrder"
              @click="isPayModalOpen = false"
            >
              បោះបង់
            </UButton>
            <UButton
              color="success"
              icon="i-heroicons-check-circle"
              :loading="isPayingOrder"
              @click="handleConfirmStaffPayment"
            >
              បញ្ជាក់ &amp; ផ្ញើចូល Telegram
            </UButton>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
