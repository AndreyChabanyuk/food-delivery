'use client'

import { useRestaurants } from '@/features/restaurant/api/useRestaurants'
import Link from 'next/link'
import Image from 'next/image'
import { useEffect } from 'react'

export default function HomePage() {

  const { data, isLoading } = useRestaurants({ limit: 3 })
  useEffect(() => {
		console.log(data)
	}, [data])
  if(isLoading) return <div>Loading...</div>

  return (
		<section>
			<h1 className='text-2xl font-bold mb-4'>Popular Restaurants</h1>
			<div className='grid grid-cols-6 gap-4 '>
				{data.map((r: any) => (
					<Link
						key={r.id}
						href={`/restaurants/${r.slug}`}
						className='border rounded-xl hover:shadow'
					>
						<div className='relative h-[160px] w-full'>
							<Image src={r.image} alt={r.name} fill className='rounded-t-xl' />
						</div>
						<div className='relative h-[63px] w-full bg-secondary'>
							<h2 className='font-semibold text-white'>{r.name}</h2>
						</div>
					</Link>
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