import type { MetadataRoute } from 'next';
import { getFeaturedCollections, getPublicCategories, getPublicRestaurants, getPublicRestaurant, getPublicSiteUrl } from '@/shared/api/catalog.server';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getPublicSiteUrl();
  if (!siteUrl) return [];

  const [restaurants, categories, collections] = await Promise.all([
    getPublicRestaurants().catch(() => []),
    getPublicCategories().catch(() => []),
    getFeaturedCollections().catch(() => []),
  ]);

  const restaurantMenus = await Promise.all(
    restaurants.map((restaurant) => getPublicRestaurant(restaurant.slug).catch(() => null)),
  );
  const menuItemPages = restaurantMenus.flatMap((restaurant) =>
    restaurant?.menus.flatMap((menu) =>
      menu.categories.flatMap((category) =>
        category.items.map((item) => ({
          url: new URL(`/restaurants/${encodeURIComponent(restaurant.slug)}/menu/${encodeURIComponent(item.id)}`, siteUrl).toString(),
          changeFrequency: 'weekly' as const,
          priority: 0.6,
        })),
      ),
    ) ?? [],
  );

  return [
    { url: new URL('/', siteUrl).toString(), changeFrequency: 'daily', priority: 1 },
    { url: new URL('/restaurants', siteUrl).toString(), changeFrequency: 'daily', priority: 0.9 },
    { url: new URL('/collections', siteUrl).toString(), changeFrequency: 'weekly', priority: 0.7 },
    ...restaurants.map((restaurant) => ({
      url: new URL(`/restaurants/${encodeURIComponent(restaurant.slug)}`, siteUrl).toString(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    })),
    ...categories.map((category) => ({
      url: new URL(`/categories/${encodeURIComponent(category.slug)}`, siteUrl).toString(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...collections.map((collection) => ({
      url: new URL(`/collections/${encodeURIComponent(collection.slug)}`, siteUrl).toString(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...menuItemPages,
  ];
}
