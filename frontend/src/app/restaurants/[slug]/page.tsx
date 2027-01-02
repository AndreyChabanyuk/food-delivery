import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ArrowRightIcon from '@/shared/ui/icons/ArrowRightIcon'
import BackLink from '@/shared/ui/BackLink'
import { getPublicRestaurant } from '@/shared/api/catalog.server'
import { formatRubles } from '@/utils/formatRubles'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const restaurant = await getPublicRestaurant(slug)
  if (!restaurant) {
    return {
      title: 'Ресторан не найден',
      robots: { index: false, follow: false },
    }
  }
  const title = `${restaurant.name} — меню и доставка`
  const description = `Меню ресторана ${restaurant.name}: блюда, цены и заказ с доставкой.`
  const url = `/restaurants/${encodeURIComponent(slug)}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      title,
      description,
      url,
      images: restaurant.image ? [restaurant.image] : undefined,
    },
    twitter: {
      card: restaurant.image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: restaurant.image ? [restaurant.image] : undefined,
    },
  }
}

export default async function RestaurantPage({ params }: PageProps) {
  const { slug } = await params
  const restaurant = await getPublicRestaurant(slug)
  if (!restaurant) notFound()

  return (
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      <BackLink href="/restaurants">Все рестораны</BackLink>
      <h1 className="mb-8 text-3xl font-bold">{restaurant.name}</h1>
      {restaurant.menus.map((menu) => (
        <section key={menu.id} className="mb-10">
          <h2 className="mb-5 text-2xl font-semibold">{menu.name}</h2>
          {menu.categories.map((category) => (
            <section key={category.id} className="mb-8">
              <h3 className="mb-4 text-xl font-semibold">{category.name}</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {category.items.map((item) => {
                  const image =
                    item.image?.startsWith('/') && item.image !== '/url'
                      ? item.image
                      : category.image?.startsWith('/')
                        ? category.image
                        : null
                  const startingPrice = item.variants.length
                    ? Math.min(...item.variants.map((variant) => variant.price))
                    : null
                  return (
                    <Link
                      key={item.id}
                      href={`/restaurants/${slug}/menu/${item.id}`}
                      className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
                    >
                      <div className="relative aspect-[16/10] bg-[#fff4ee]">
                        {image ? (
                          <Image
                            src={image}
                            alt={item.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-contain p-3"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sm text-gray-500">
                            Фото скоро появится
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-4 p-4">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#03081f]">{item.name}</p>
                          {startingPrice !== null && (
                            <p className="mt-1 text-sm text-gray-600">
                              {item.variants.length > 1 ? 'от ' : ''}
                              {formatRubles(startingPrice)}
                            </p>
                          )}
                        </div>
                        <span
                          aria-hidden="true"
                          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-orange-50 text-secondary transition group-hover:bg-secondary group-hover:text-white [&_svg]:size-4"
                        >
                          <ArrowRightIcon color="currentColor" width={20} height={20} />
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          ))}
        </section>
      ))}
    </main>
  )
}
