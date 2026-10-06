'use client'

import HeroBanner from '@/widgets/hero-banner/HeroBanner'
import { PopularRestaurants } from '@/features/restaurant/components/PopularRestaurants'
import { PopularCategories } from '@/features/categories/components/PopularCategories'
import { About } from '@/widgets/About'



export default function HomePage() {


  return (
		<>
			<HeroBanner />
			<PopularRestaurants />
			<PopularCategories />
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