import { useQuery } from '@tanstack/react-query'
import { getCategory, getPopularCategories } from '@/shared/api/categories'
import type { CategoryListItem } from '@/shared/types/category.types'

export type { CategoryListItem } from '@/shared/types/category.types'

export function usePopularCategories(params?: { limit?: number; offset?: number }, initialData?: CategoryListItem[]) {
  return useQuery<CategoryListItem[]>({
    queryKey: ['popularCategories', params],
    queryFn: () => getPopularCategories(params),
    initialData,
    staleTime: 60_000,
  })
}

export function useCategory(slug: string) {
  return useQuery({
    queryKey: ['category', slug],
    queryFn: () => getCategory(slug),
    enabled: Boolean(slug),
  })
}
