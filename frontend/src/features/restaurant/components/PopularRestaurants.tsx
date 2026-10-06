'use client'

import { useRestaurants } from '@/features/restaurant/api/useRestaurants'
import { CatalogCard } from '@/shared/ui/CatalogCard/CatalogCard'
import Heading from '@/shared/ui/Heading'

export function PopularRestaurants() {
	const { data, isLoading } = useRestaurants({ limit: 3 })
	const gridClassName = 'grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 min-[900px]:grid-cols-3 sm:gap-5'

	return (
		<section className="layout-bottom w-full max-w-350">
			<Heading level="h2" className="mb-4 text-2xl font-bold sm:text-3xl">
				Популярные рестораны
			</Heading>
			{isLoading ? (
				<div aria-label="Загрузка ресторанов" className={gridClassName}>
					{Array.from({ length: 3 }, (_, index) => (
						<div key={index} className="overflow-hidden rounded-xl border border-gray-200">
							<div className="aspect-16/10 animate-pulse bg-gray-200" />
							<div className="h-16 animate-pulse bg-gray-300" />
						</div>
					))}
				</div>
			) : (
				<div className={gridClassName}>
					{data?.map(restaurant => (
						<CatalogCard key={restaurant.id} items={restaurant} />
					))}
				</div>
			)}
		</section>
	)
}
