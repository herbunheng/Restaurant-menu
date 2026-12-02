import type { Category } from '@restaurant-menu/shared'

/**
 * Shared public categories state & selected category filter
 * ប្រើរួមគ្នារវាង Public Header (default.vue) និងទំព័រមុខ (index.vue)
 */
export function usePublicCategories() {
  const selectedCategoryId = useState<string>('public-selected-category', () => 'all')

  const { data: categoriesData, status: categoriesStatus, refresh: refreshCategories } = useApiData<Category[]>(
    'public-categories',
    '/api/categories'
  )

  const categories = computed(() => categoriesData.value ?? [])

  function setCategory(id: string) {
    selectedCategoryId.value = id || 'all'
  }

  return {
    categories,
    categoriesStatus,
    selectedCategoryId,
    setCategory,
    refreshCategories
  }
}
