import { useQuery } from '@tanstack/react-query';
import { getCollection, getFeaturedCollections } from '@/shared/api/collections';

export function useFeaturedCollections() {
  return useQuery({
    queryKey: ['featuredCollections'],
    queryFn: getFeaturedCollections,
  });
}

export function useCollection(slug: string) {
  return useQuery({
    queryKey: ['collection', slug],
    queryFn: () => getCollection(slug),
    enabled: Boolean(slug),
  });
}
