'use client'

import { useEffect, useState } from 'react'
import HeroBanner from '@/widgets/hero-banner/HeroBanner'
import { PopularRestaurants } from '@/features/restaurant/components/PopularRestaurants'
import { PopularCategories } from '@/features/categories/components/PopularCategories'
import { About } from '@/widgets/About'
import { PopularDiscounts } from '@/features/discounts/components/PopularDiscounts'
import { FeaturedCollections } from '@/features/collections/components/FeaturedCollections'
import { CatalogSearchResults } from '@/features/search/components/CatalogSearchResults'
import { useCatalogSearchStore } from '@/features/search/store/search.store'



export default function HomePage() {
  const query = useCatalogSearchStore((state) => state.query)
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query.trim()), 350)
    return () => window.clearTimeout(timeout)
  }, [query])

  return (
		<>
			{query.trim() ? (
				<CatalogSearchResults query={query} debouncedQuery={debouncedQuery} />
			) : (
				<>
					<HeroBanner />
					<PopularRestaurants />
					<PopularCategories />
					<PopularDiscounts />
					<FeaturedCollections />
					<About />
				</>
			)}
		</>
	)
}


/* 
React вызывает useQuery
TanStack делает fetch → /api/restaurants
получает данные из Prisma
кеширует
отдаёт в UI
*/


/* Архитектура
Frontend (React)
   ↓ fetch
Next API (/api/...)
   ↓
Prisma
   ↓
Postgres
*/
