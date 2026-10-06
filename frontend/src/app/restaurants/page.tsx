'use client'

import { useRestaurants } from '@/features/restaurant/api/useRestaurants'
import Link from 'next/link'

export default function HomePage() {
	const { data, isLoading } = useRestaurants()
	console.log('GDGD')
	if (isLoading) return <div>Loading...</div>

	return (
		<section>
			<h1 className='text-2xl font-bold mb-4'>Популярные рестораны</h1>
			<div className='grid grid-cols-3 gap-4'>
				{data && data.map((r: any) => (
					<Link
						key={r.id}
						href={`/restaurants/${r.slug}`}
						className='border rounded-xl p-4 hover:shadow'
					>
						<h2 className='font-semibold'>{r.name}</h2>
					</Link>
				))}
			</div>
		</section>
	)
}
