import type { Metadata } from 'next'
import { CollectionCard } from '@/features/collections/components/CollectionCard'
import Heading from '@/shared/ui/Heading'
import { getFeaturedCollections } from '@/shared/api/catalog.server'

export const metadata: Metadata = {
  title: 'Подборки блюд',
  description: 'Готовые подборки блюд из меню ресторанов с составом и стоимостью заказа.',
  alternates: { canonical: '/collections' },
  openGraph: {
    type: 'website',
    title: 'Подборки блюд',
    description: 'Готовые подборки блюд из меню ресторанов с составом и стоимостью заказа.',
    url: '/collections',
  },
  twitter: {
    card: 'summary',
    title: 'Подборки блюд',
    description: 'Готовые подборки блюд из меню ресторанов с составом и стоимостью заказа.',
  },
}

export default async function CollectionsPage() {
  const collections = await getFeaturedCollections()

  return (
    <section className="mx-auto w-full max-w-350 py-4">
      <Heading level="h1" className="mb-2 text-2xl font-bold sm:text-3xl">
        Подборки для вашего заказа
      </Heading>
      <p className="mb-6 max-w-2xl text-sm text-gray-600 sm:text-base">
        Выберите готовую идею, посмотрите состав и откройте меню заведения.
      </p>
      {!collections.length ? (
        <p className="text-sm text-gray-500">Пока нет доступных подборок.</p>
      ) : (
        <div role="list" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      )}
    </section>
  )
}
