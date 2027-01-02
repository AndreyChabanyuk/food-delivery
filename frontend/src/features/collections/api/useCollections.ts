import { useQuery } from '@tanstack/react-query'
import { getCollection, getFeaturedCollections } from '@/shared/api/collections'
import type { OrderCollection } from '@/shared/api/collections'

export function useFeaturedCollections(initialData?: OrderCollection[]) {
  return useQuery({
    queryKey: ['featuredCollections'],
    queryFn: getFeaturedCollections,
    initialData,
    staleTime: 60_000,
  })
}

export function useCollection(slug: string) {
  return useQuery({
    queryKey: ['collection', slug],
    queryFn: () => getCollection(slug),
    enabled: Boolean(slug),
  })
}
