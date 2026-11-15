import { useQuery } from '@tanstack/react-query';
import { searchCatalog } from '@/shared/api/catalog-search';

export function useCatalogSearch(query: string) {
  const normalizedQuery = query.trim();

  return useQuery({
    queryKey: ['catalogSearch', normalizedQuery],
    queryFn: () => searchCatalog(normalizedQuery),
    enabled: normalizedQuery.length >= 2,
    staleTime: 30_000,
  });
}
