'use client'

import { useRestaurants } from '@/features/restaurant/api/useRestaurants'
import { RestaurantCard } from '@/features/restaurant/components/RestaurantCard'
import BackLink from '@/shared/ui/BackLink'

export default function RestaurantsPage() {
	const { data, isLoading, isError } = useRestaurants()

	return (
		<main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8">
			<BackLink href="/">На главную</BackLink>
			<h1 className="mb-6 text-3xl font-bold text-[#03081f] sm:text-4xl">Все рестораны</h1>

			{isLoading ? (
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{Array.from({ length: 6 }, (_, index) => (
						<div key={index} className="h-42 animate-pulse rounded-2xl border border-gray-200 bg-gray-100" />
					))}
				</div>
			) : isError ? (
				<p className="rounded-2xl bg-red-50 p-5 text-red-700">Не удалось загрузить рестораны. Попробуйте обновить страницу.</p>
			) : data?.length ? (
				<div role="list" aria-label="Список ресторанов" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{data.map((restaurant) => (
						<RestaurantCard key={restaurant.id} restaurant={restaurant} layout="grid" />
					))}
				</div>
			) : (
				<p className="rounded-2xl bg-gray-50 p-5 text-gray-600">Пока нет доступных ресторанов.</p>
			)}
		</main>
	)
}
