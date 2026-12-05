'use client';

import { useEffect, useState } from 'react';
import HeroBanner from '@/widgets/hero-banner/HeroBanner';
import { PopularRestaurants } from '@/features/restaurant/components/PopularRestaurants';
import { PopularCategories } from '@/features/categories/components/PopularCategories';
import { About } from '@/widgets/About';
import { PopularDiscounts } from '@/features/discounts/components/PopularDiscounts';
import { FeaturedCollections } from '@/features/collections/components/FeaturedCollections';
import { CatalogSearchResults } from '@/features/search/components/CatalogSearchResults';
import { useCatalogSearchStore } from '@/features/search/store/search.store';
import type { RestaurantCardData } from '@/shared/types/restaurant.types';
import type { CategoryListItem } from '@/shared/types/category.types';
import type { FeaturedPromotion } from '@/shared/api/promotions';
import type { OrderCollection } from '@/shared/api/collections';

type Props = {
  initialRestaurants: RestaurantCardData[];
  initialCategories: CategoryListItem[];
  initialPromotions: FeaturedPromotion[];
  initialCollections: OrderCollection[];
};

export function HomePageClient({ initialRestaurants, initialCategories, initialPromotions, initialCollections }: Props) {
  const query = useCatalogSearchStore((state) => state.query);
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => window.clearTimeout(timeout);
  }, [query]);

  return (
    <main>
      {query.trim() ? (
        <CatalogSearchResults query={query} debouncedQuery={debouncedQuery} />
      ) : (
        <>
          <HeroBanner />
          <PopularRestaurants initialData={initialRestaurants} />
          <PopularCategories initialData={initialCategories} />
          <PopularDiscounts initialData={initialPromotions} />
          <FeaturedCollections initialData={initialCollections} />
          <About />
        </>
      )}
    </main>
  );
}
