import 'server-only';

import { cache } from 'react';
import type { CategoryDetails, CategoryListItem } from '@/shared/types/category.types';
import type { MenuItemDetails } from '@/shared/types/menu.types';
import type { RestaurantCardData } from '@/shared/types/restaurant.types';
import type { FeaturedPromotion } from '@/shared/api/promotions';
import type { OrderCollection } from '@/shared/api/collections';

export type RestaurantMenuData = {
  id: string;
  name: string;
  slug: string;
  image: string;
  status: string;
  menus: {
    id: string;
    name: string;
    categories: {
      id: string;
      name: string;
      image: string | null;
      items: {
        id: string;
        name: string;
        description: string | null;
        image: string | null;
        variants: { id: string; name: string; price: number }[];
      }[];
    }[];
  }[];
};

export function getPublicSiteUrl(): URL | null {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const vercelProductionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const rawUrl = configuredUrl || (vercelProductionHost ? `https://${vercelProductionHost}` : null);

  if (!rawUrl) {
    return process.env.NODE_ENV === 'production' ? null : new URL('http://localhost:3000');
  }

  try {
    const url = new URL(rawUrl);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

async function fetchCatalog<T>(path: string, tags: string[]): Promise<T | null> {
  const baseUrl = process.env.BACKEND_URL ?? (
    process.env.VERCEL_ENV
      ? ''
      : 'http://localhost:3001'
  );
  if (!baseUrl) throw new Error('BACKEND_URL must point to the deployed NestJS API.');
  const response = await fetch(new URL(path, `${baseUrl.replace(/\/$/, '')}/`), {
    next: { revalidate: 60, tags },
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Catalog API returned ${response.status} for ${path}`);
  }

  return response.json() as Promise<T>;
}

export const getPublicRestaurants = cache(async () =>
  (await fetchCatalog<RestaurantCardData[]>('/restaurants', ['restaurants'])) ?? [],
);

export const getPopularRestaurants = cache(async () =>
  (await fetchCatalog<RestaurantCardData[]>('/restaurants?limit=5', ['restaurants'])) ?? [],
);

export const getPopularCategories = cache(async () =>
  (await fetchCatalog<CategoryListItem[]>('/categories/popular?limit=20', ['categories'])) ?? [],
);

export const getPublicCategories = cache(async () =>
  (await fetchCatalog<CategoryListItem[]>('/categories', ['categories'])) ?? [],
);

export const getFeaturedPromotions = cache(async () =>
  (await fetchCatalog<FeaturedPromotion[]>('/promotions/featured', ['promotions'])) ?? [],
);

export const getFeaturedCollections = cache(async () =>
  (await fetchCatalog<OrderCollection[]>('/collections/featured', ['collections'])) ?? [],
);

export const getPublicRestaurant = cache((slug: string) =>
  fetchCatalog<RestaurantMenuData>(`/restaurants/${encodeURIComponent(slug)}`, [`restaurant:${slug}`, 'restaurants']),
);

export const getPublicMenuItem = cache((slug: string, itemId: string) =>
  fetchCatalog<MenuItemDetails>(
    `/restaurants/${encodeURIComponent(slug)}/menu-items/${encodeURIComponent(itemId)}`,
    [`restaurant:${slug}`, `menu-item:${itemId}`],
  ),
);

export const getPublicCategory = cache((slug: string) =>
  fetchCatalog<CategoryDetails>(`/categories/${encodeURIComponent(slug)}`, [`category:${slug}`, 'categories']),
);

export const getPublicCollection = cache((slug: string) =>
  fetchCatalog<OrderCollection>(`/collections/${encodeURIComponent(slug)}`, [`collection:${slug}`, 'collections']),
);
