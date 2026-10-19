'use client'

import HeroBanner from '@/widgets/hero-banner/HeroBanner'
import { PopularRestaurants } from '@/features/restaurant/components/PopularRestaurants'
import { PopularCategories } from '@/features/categories/components/PopularCategories'
import { About } from '@/widgets/About'
import { PopularDiscounts } from '@/features/discounts/components/PopularDiscounts'
import { FeaturedCollections } from '@/features/collections/components/FeaturedCollections'



export default function HomePage() {


  return (
		<>
			<HeroBanner />
			<PopularRestaurants />
			<PopularCategories />
			<PopularDiscounts />
			<FeaturedCollections />
			<About/>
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
