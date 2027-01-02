import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublicCategory } from '@/shared/api/catalog.server'
import BackLink from '@/shared/ui/BackLink'
import { formatRubles } from '@/utils/formatRubles'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const category = await getPublicCategory(slug)
  if (!category) {
    return {
      title: 'Категория не найдена',
      robots: { index: false, follow: false },
    }
  }
  const title = `${category.name} с доставкой`
  const description = `${category.name}: блюда и рестораны с доставкой. Выберите блюдо и посмотрите актуальные цены.`
  const url = `/categories/${encodeURIComponent(slug)}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title,
      description,
      url,
      images: category.image ? [category.image] : undefined,
    },
    twitter: {
      card: category.image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: category.image ? [category.image] : undefined,
    },
  }
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params
  const category = await getPublicCategory(slug)
  if (!category) notFound()

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8">
      <BackLink href="/">На главную</BackLink>
      <h1 className="mb-8 text-3xl font-bold text-[#03081f] sm:text-4xl">{category.name}</h1>
      {category.restaurants.length === 0 ? (
        <p className="rounded-2xl bg-gray-50 p-6 text-gray-600">Пока нет ресторанов с блюдами в этой категории.</p>
      ) : (
        <div className="space-y-10">
          {category.restaurants.map((restaurant) => (
            <section key={restaurant.id} aria-labelledby={`restaurant-${restaurant.id}`}>
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 id={`restaurant-${restaurant.id}`} className="text-2xl font-semibold">
                    {restaurant.name}
                  </h2>
                  {restaurant.status !== 'OPEN' ? (
                    <p className="mt-1 text-sm text-gray-500">
                      {restaurant.status === 'BUSY' ? 'Высокая нагрузка' : 'Сейчас не принимает заказы'}
                    </p>
                  ) : null}
                </div>
                <Link
                  href={`/restaurants/${restaurant.slug}`}
                  className="shrink-0 text-sm font-semibold text-secondary hover:underline"
                >
                  Меню ресторана →
                </Link>
              </div>
              <div className="hide-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
                {restaurant.items.map((dish) => {
                  const price =
                    dish.variants.length > 1
                      ? `от ${formatRubles(Math.min(...dish.variants.map(({ price }) => price)))}`
                      : dish.variants[0]
                        ? formatRubles(dish.variants[0].price)
                        : 'Цена уточняется'
                  return (
                    <Link
                      key={dish.id}
                      href={`/restaurants/${restaurant.slug}/menu/${dish.id}`}
                      className="group flex w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="relative h-48 bg-[#fff4ee]">
                        {dish.image?.startsWith('/') && dish.image !== '/url' ? (
                          <Image src={dish.image} alt={dish.name} fill sizes="300px" className="object-contain p-4" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sm text-gray-500">
                            Фото блюда скоро появится
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="text-lg font-semibold text-[#03081f]">{dish.name}</h3>
                        <p className="mt-2 line-clamp-2 min-h-10 text-sm text-gray-600">
                          {dish.description || 'Описание пока не добавлено'}
                        </p>
                        <div className="mt-auto pt-4 font-semibold text-secondary">{price}</div>
                        <span className="mt-2 text-sm font-semibold text-secondary">Подробнее о блюде →</span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  )
}
