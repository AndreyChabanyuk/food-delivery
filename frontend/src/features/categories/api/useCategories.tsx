import { getCategories } from '@/shared/api/categories'
import { Restaurant } from '@prisma/client'
import { useQuery } from '@tanstack/react-query'

export function useCategories(params?: { limit?: number; offset?: number }) {
	return useQuery<Restaurant[]>({
		queryKey: ['categories', params],
		queryFn: () => getCategories(params),
	})
}
