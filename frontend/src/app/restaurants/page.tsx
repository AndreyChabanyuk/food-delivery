import type { Metadata } from 'next'
import { getPublicRestaurants } from '@/shared/api/catalog.server'
import { RestaurantCard } from '@/features/restaurant/components/RestaurantCard'
import BackLink from '@/shared/ui/BackLink'

export const metadata: Metadata = {
  title: 'Все рестораны с доставкой',
  description: 'Выберите ресторан, посмотрите меню и закажите блюда с доставкой.',
  alternates: { canonical: '/restaurants' },
  openGraph: {
    type: 'website',
    title: 'Все рестораны с доставкой',
    description: 'Выберите ресторан, посмотрите меню и закажите блюда с доставкой.',
    url: '/restaurants',
  },
  twitter: {
    card: 'summary',
    title: 'Все рестораны с доставкой',
    description: 'Выберите ресторан, посмотрите меню и закажите блюда с доставкой.',
  },
}

export default async function RestaurantsPage() {
  const restaurants = await getPublicRestaurants()

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8">
      <BackLink href="/">На главную</BackLink>
      <h1 className="mb-6 text-3xl font-bold text-[#03081f] sm:text-4xl">Все рестораны</h1>
      {restaurants.length ? (
        <div role="list" aria-label="Список ресторанов" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} layout="grid" />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl bg-gray-50 p-5 text-gray-600">Пока нет доступных ресторанов.</p>
      )}
    </main>
  )
}
