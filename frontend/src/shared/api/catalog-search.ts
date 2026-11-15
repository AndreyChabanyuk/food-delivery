import type { CatalogSearchResults } from '@/shared/types/catalog-search.types';

export async function searchCatalog(query: string): Promise<CatalogSearchResults> {
  const params = new URLSearchParams({ q: query });
  const response = await fetch(`/api/restaurants/search?${params.toString()}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Не удалось выполнить поиск');
  }

  return response.json() as Promise<CatalogSearchResults>;
}
