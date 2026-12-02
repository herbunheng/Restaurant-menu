<script setup lang="ts">
const { categories, categoriesStatus, selectedCategoryId, setCategory } = usePublicCategories()
const route = useRoute()

const scrollContainerRef = ref<HTMLElement | null>(null)
const singleRowMeasureRef = ref<HTMLElement | null>(null)
const needsTwoRows = ref(false)
let resizeObserver: ResizeObserver | null = null

function updateRowLayout() {
  const container = scrollContainerRef.value
  const measureEl = singleRowMeasureRef.value
  if (!container || !measureEl || categories.value.length <= 1) {
    needsTwoRows.value = false
    return
  }
  needsTwoRows.value = measureEl.scrollWidth > container.clientWidth
}

const categoryRows = computed(() => {
  if (!categories.value.length) return []
  if (!needsTwoRows.value) return [categories.value]
  const mid = Math.ceil(categories.value.length / 2)
  return [categories.value.slice(0, mid), categories.value.slice(mid)]
})

watch(
  categories,
  async () => {
    await nextTick()
    updateRowLayout()
  },
  { flush: 'post' }
)

onMounted(() => {
  updateRowLayout()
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
  <div class="min-h-screen flex flex-col bg-background text-foreground">
    <!-- ══════ HEADER ══════ -->
    <header
      class="sticky top-0 z-40 w-full bg-background/85 backdrop-blur-md border-b border-gray-200 dark:border-gray-800"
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
            class="invisible pointer-events-none absolute top-0 left-0 h-0 overflow-hidden flex items-center gap-1.5 whitespace-nowrap"
          >
            <span
              v-for="cat in categories"
              :key="`measure-${cat.id}`"
              class="px-3 py-1.5 text-xs font-semibold shrink-0"
            >
              {{ cat.name }}
            </span>
          </div>
        </nav>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="border-t border-gray-200 dark:border-gray-800 py-5 bg-gray-50/50 dark:bg-gray-900/50">
      <div class="container mx-auto px-4 text-center text-sm text-gray-500 dark:text-gray-400">
        © {{ new Date().getFullYear() }} Happy Dontrei Coffee Restaurant. Open daily 7:00 AM – 11:00 PM
      </div>
    </footer>
  </div>
</template>
