<script setup lang="ts">
import type { MenuItem, Category, ApiResponse } from '@restaurant-menu/shared';

// Fetch menu items and categories — API wraps results in { success, data, timestamp }
const { data: menuData } = await useAsyncData<MenuItem[]>('home-menu', async () => {
  const res = await $fetch<ApiResponse<MenuItem[]>>('/api/menu');
  return res.data ?? [];
});
const { data: categoriesData } = await useAsyncData<Category[]>('home-categories', async () => {
  const res = await $fetch<ApiResponse<Category[]>>('/api/categories');
  return res.data ?? [];
});

const menuItems = computed(() => menuData.value ?? []);
const categories = computed(() => categoriesData.value ?? []);

// Shared shift state (synced with header)
const { activeShift, activeShift$ } = useShift();

// Map shift → category keywords
function getItemsForShift(shiftId: string): MenuItem[] {
  const keywords: Record<string, string[]> = {
    morning: ['breakfast', 'morning', 'ពេលព្រឹក', 'អាហារពេលព្រឹក'],
    moon: ['night', 'dinner', 'alcohol', 'beer', 'drink', 'wine', 'cocktail', 'food',
      'ពេលយប់', 'អាហារ', 'ស្រា', 'គ្រឿងស្រវឹង'],
  };

  const kw = keywords[shiftId] ?? [];
  const matchedCatIds = categories.value
    .filter((cat) => kw.some((k) => cat.name.toLowerCase().includes(k.toLowerCase())))
    .map((cat) => cat.id);

  if (matchedCatIds.length > 0) {
    return menuItems.value.filter(
      (item) => item.isAvailable && item.categoryId != null && matchedCatIds.includes(item.categoryId),
    );
  }
  // Fallback: all available items
  return menuItems.value.filter((item) => item.isAvailable);
}

const displayedItems = computed(() => getItemsForShift(activeShift.value));

function formatPrice(item: MenuItem): string {
  if (item.hasVariants && item.variants?.length) {
    const min = Math.min(...item.variants.map((v) => v.price));
    return `From $${min.toFixed(2)}`;
  }
  return `$${Number(item.price).toFixed(2)}`;
}
</script>

<template>
  <div class="min-h-screen pt-4">

    <!-- ==================== SECTION BANNER ==================== -->
    <div class="container mx-auto px-4 mb-5">
      <div
        class="flex items-center gap-4 px-5 py-4 rounded-2xl bg-gradient-to-r transition-all duration-300"
        :class="activeShift$.bgBanner">
        <div class="w-11 h-11 rounded-xl bg-white dark:bg-gray-900 shadow-xs flex items-center justify-center flex-shrink-0">
          <UIcon :name="activeShift$.icon" class="w-6 h-6" :class="activeShift$.color" />
        </div>
        <div class="flex-1 min-w-0">
          <h2 class="text-base font-black text-gray-900 dark:text-white leading-tight">{{ activeShift$.label }}</h2>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            {{ activeShift$.labelKh }}
            <span v-if="displayedItems.length > 0" class="font-semibold text-gray-700 dark:text-gray-300">
              · {{ displayedItems.length }} items
            </span>
          </p>
        </div>
        <!-- Time badge -->
        <span
          class="hidden sm:inline-flex text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap"
          :style="{ background: activeShift$.accent + '1a', color: activeShift$.accent }">
          {{ activeShift$.time }}
        </span>
      </div>
    </div>

    <!-- ==================== MENU GRID ==================== -->
    <div class="container mx-auto px-4 pb-16">

      <!-- Loading Skeleton -->
      <div v-if="!menuData" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <div v-for="i in 10" :key="i" class="rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse aspect-[3/4]" />
      </div>

      <!-- Items Grid -->
      <div
        v-else-if="displayedItems.length > 0"
        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <div
          v-for="item in displayedItems"
          :key="item.id"
          class="group relative rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col">

          <!-- Image area -->
          <div class="relative w-full aspect-square bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 overflow-hidden">
            <NuxtImg
              v-if="item.imageUrl"
              :src="item.imageUrl"
              :alt="item.name"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
            <!-- No-image placeholder -->
            <div v-else class="w-full h-full flex items-center justify-center">
              <UIcon :name="activeShift$.icon" class="w-14 h-14 opacity-20" :class="activeShift$.color" />
            </div>
            <!-- Sold Out overlay -->
            <div
              v-if="!item.isAvailable"
              class="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
              <span class="text-white text-xs font-bold bg-red-500 px-2 py-1 rounded-full">Sold Out</span>
            </div>
            <!-- Variant count badge -->
            <div
              v-if="item.hasVariants && item.variants?.length"
              class="absolute top-2 right-2 bg-black/55 backdrop-blur-sm text-white text-xs font-semibold px-2 py-0.5 rounded-full">
              {{ item.variants.length }} sizes
            </div>
          </div>

          <!-- Info -->
          <div class="p-3 flex flex-col flex-1 justify-between gap-1.5">
            <p class="text-sm font-bold text-gray-900 dark:text-white leading-snug line-clamp-2">
              {{ item.name }}
            </p>
            <div class="flex items-center justify-between gap-1 mt-auto">
              <span class="text-sm font-black" :style="{ color: activeShift$.accent }">
                {{ formatPrice(item) }}
              </span>
              <button
                type="button"
                class="w-7 h-7 rounded-full flex items-center justify-center text-white transition-all hover:scale-110 active:scale-90 flex-shrink-0 cursor-pointer"
                :style="{ background: activeShift$.accent }"
                :aria-label="`Add ${item.name}`">
                <UIcon name="i-heroicons-plus" class="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-20">
        <div class="inline-flex w-20 h-20 rounded-3xl bg-gray-100 dark:bg-gray-800 items-center justify-center mb-4">
          <UIcon :name="activeShift$.icon" class="w-10 h-10 text-gray-300 dark:text-gray-600" />
        </div>
        <p class="text-lg font-bold text-gray-500 dark:text-gray-400">No items yet</p>
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-1">
          Items will appear here once added from the admin panel.
        </p>
      </div>

    </div>
  </div>
</template>
