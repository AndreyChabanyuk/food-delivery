'use client'

import { useRestaurants } from '@/features/restaurant/api/useRestaurants'
import { useEffect } from 'react'
import { RestaurantCard } from '@/features/restaurant/components/RestaurantCard'
import Heading from '@/shared/ui/Heading'


export default function HomePage() {

  const { data, isLoading }  = useRestaurants({ limit: 3 })
  useEffect(() => {
		console.log(data)
	}, [data])
  if(isLoading) return <div>Loading...</div>

  return (
		<section>
			<Heading level='h2' className='text-3xl font-bold mb-4'>
				Popular Restaurants
			</Heading>
			{/* <h1 className='text-3xl font-bold mb-4'>Popular Restaurants</h1> */}
			<div className='grid grid-cols-6 gap-4 '>
				{data?.map(r => (
					<RestaurantCard key={r.id} restaurant={r} />
				))}
			</div>
		</section>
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