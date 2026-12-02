<script setup lang="ts">
const { categories, categoriesStatus, selectedCategoryId, setCategory } = usePublicCategories()
const {
  isTelegram,
  isMiniAppUI,
  telegramUser,
  telegramDisplayName,
  telegramTopInset,
  telegramBottomInset,
  isStaff
} = useTelegramWebApp()
const { user: authUser } = useAuth()
const { cartCount } = useCart()
const route = useRoute()

const scrollContainerRef = ref<HTMLElement | null>(null)
const singleRowMeasureRef = ref<HTMLElement | null>(null)
const needsTwoRows = ref(false)
let resizeObserver: ResizeObserver | null = null

function updateRowLayout() {
  const container = scrollContainerRef.value
  const measureEl = singleRowMeasureRef.value
  if (!container || !measureEl || categories.value.length <= 1 || container.clientWidth === 0) {
    needsTwoRows.value = false
    return
  }
  needsTwoRows.value = measureEl.offsetWidth > container.clientWidth
}

const categoryRows = computed(() => {
  if (!categories.value.length) return []
  if (!needsTwoRows.value) return [categories.value]
  const mid = Math.ceil(categories.value.length / 2)
  return [categories.value.slice(0, mid), categories.value.slice(mid)]
})

watch(
  [categories, categoriesStatus, isTelegram, () => route.path],
  async () => {
    await nextTick()
    updateRowLayout()
    if (import.meta.client) {
      window.setTimeout(updateRowLayout, 100)
    }
  },
  { flush: 'post', immediate: true }
)

onMounted(() => {
  updateRowLayout()
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => updateRowLayout())
  }
  if (scrollContainerRef.value && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => updateRowLayout())
    resizeObserver.observe(scrollContainerRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
})

function handleCategoriesWheel(event: WheelEvent) {
  const container = scrollContainerRef.value
  if (!container || container.scrollWidth <= container.clientWidth) return
  if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
    event.preventDefault()
    container.scrollLeft += event.deltaY
  }
}

async function handleSelectCategory(categoryId: string) {
  setCategory(categoryId)
  if (route.path !== '/') {
    await navigateTo('/')
  }
}
</script>

<template>
  <div
    class="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100"
    :class="{ 'overscroll-y-none': isMiniAppUI }"
  >
    <!-- ══════ HEADER ══════ -->
    <header
      v-show="route.path !== '/me' && route.path !== '/order'"
      class="sticky top-0 z-40 w-full bg-white/95 dark:bg-gray-950/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 pt-[env(safe-area-inset-top)]"
      :style="isTelegram && telegramTopInset > 0 ? { paddingTop: `${telegramTopInset}px` } : undefined"
    >
      <div class="container mx-auto flex min-h-14 items-center px-4 py-2">
        <!-- Categories Navigation: [All] stretches full height alongside max 2 scrollable rows -->
        <nav
          aria-label="Menu categories"
          class="relative w-full flex items-stretch gap-2"
        >
          <button
            type="button"
            class="px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 flex items-center justify-center transition-all duration-200 cursor-pointer"
            :class="
              selectedCategoryId === 'all'
                ? 'bg-primary-600 text-white shadow-xs'
                : 'bg-gray-100 dark:bg-gray-800/80 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            "
            @click="handleSelectCategory('all')"
          >
            All
          </button>

          <div
            ref="scrollContainerRef"
            class="flex-1 min-w-0 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300/80 dark:[&::-webkit-scrollbar-thumb]:bg-gray-700/80"
            @wheel="handleCategoriesWheel"
          >
            <template v-if="categoriesStatus === 'pending' && categories.length === 0">
              <div class="flex items-center gap-1.5">
                <div
                  v-for="i in 4"
                  :key="i"
                  class="h-7 w-24 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse shrink-0"
                />
              </div>
            </template>

            <div
              v-else
              class="flex flex-col gap-1.5 w-max min-w-full"
            >
              <div
                v-for="(row, rowIdx) in categoryRows"
                :key="rowIdx"
                class="flex items-center gap-1.5"
              >
                <button
                  v-for="cat in row"
                  :key="cat.id"
                  type="button"
                  class="px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer"
                  :class="
                    selectedCategoryId === cat.id
                      ? 'bg-primary-600 text-white shadow-xs'
                      : 'bg-gray-100 dark:bg-gray-800/80 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  "
                  @click="handleSelectCategory(cat.id)"
                >
                  {{ cat.name }}
                </button>
              </div>
            </div>
          </div>

          <!-- Hidden single-row measurer to detect width overflow cleanly without flicker -->
          <div
            ref="singleRowMeasureRef"
            aria-hidden="true"
            class="invisible pointer-events-none absolute top-0 left-0 w-max h-0 overflow-hidden flex items-center gap-1.5 whitespace-nowrap"
          >
            <span
              v-for="cat in categories"
              :key="`measure-${cat.id}`"
              class="inline-flex items-center px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              {{ cat.name }}
            </span>
          </div>
        </nav>
      </div>
    </header>

    <!-- Main Content -->
    <main
      class="flex-1"
      :class="{ 'pb-20': isMiniAppUI }"
      :style="
        isTelegram && (route.path === '/me' || route.path === '/order') && telegramTopInset > 0
          ? { paddingTop: `${telegramTopInset}px` }
          : undefined
      "
    >
      <slot />
    </main>

    <!-- Telegram Mini App Bottom Footer (shown when connected with Telegram or logged in via Telegram on Web) -->
    <ClientOnly>
      <footer
        v-if="isMiniAppUI"
        class="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-gray-950/95 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 pb-[env(safe-area-inset-bottom)]"
        :style="telegramBottomInset > 0 ? { paddingBottom: `${telegramBottomInset}px` } : undefined"
      >
        <nav
          aria-label="Telegram navigation"
          class="container mx-auto grid grid-cols-3 h-14 px-4"
        >
          <NuxtLink
            to="/"
            class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors"
            :class="
              route.path === '/'
                ? 'text-primary-600 dark:text-primary-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            "
          >
            <UIcon
              :name="route.path === '/' ? 'i-heroicons-home-solid' : 'i-heroicons-home'"
              class="w-5 h-5"
            />
            <span>Home</span>
          </NuxtLink>

          <NuxtLink
            to="/order"
            class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors"
            :class="
              route.path === '/order'
                ? 'text-primary-600 dark:text-primary-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            "
          >
            <div class="relative flex items-center justify-center">
              <UIcon
                :name="route.path === '/order' ? 'i-heroicons-shopping-bag-solid' : 'i-heroicons-shopping-bag'"
                class="w-5 h-5"
              />
              <span
                v-if="cartCount > 0"
                class="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none flex items-center justify-center shadow-xs"
              >
                {{ cartCount > 99 ? '99+' : cartCount }}
              </span>
            </div>
            <span>{{ isStaff ? 'Staff Order' : 'Order' }}</span>
          </NuxtLink>

          <NuxtLink
            to="/me"
            class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors"
            :class="
              route.path === '/me'
                ? 'text-primary-600 dark:text-primary-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            "
          >
            <div class="relative flex items-center justify-center">
              <UAvatar
                v-if="telegramUser?.photo_url || authUser?.avatarUrl"
                :src="(telegramUser?.photo_url || authUser?.avatarUrl) ?? undefined"
                :alt="telegramDisplayName || authUser?.name || ''"
                size="2xs"
                class="ring-1"
                :class="route.path === '/me' ? 'ring-primary-500' : 'ring-transparent'"
              />
              <UIcon
                v-else
                :name="route.path === '/me' ? 'i-heroicons-user-circle-solid' : 'i-heroicons-user-circle'"
                class="w-5 h-5"
              />
              <span
                v-if="isStaff"
                class="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-gray-950"
              />
            </div>
            <span>Me</span>
          </NuxtLink>
        </nav>
      </footer>

      <!-- Standard Web Footer -->
      <footer
        v-else
        class="border-t border-gray-200 dark:border-gray-800 py-5 bg-gray-50/50 dark:bg-gray-900/50"
      >
        <div class="container mx-auto px-4 text-center text-sm text-gray-500 dark:text-gray-400">
          © {{ new Date().getFullYear() }} Happy Dontrei Coffee Restaurant. Open daily 7:00 AM – 11:00 PM
        </div>
      </footer>
    </ClientOnly>
  </div>
</template>
