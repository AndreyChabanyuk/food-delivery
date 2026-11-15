'use client';

import Image from 'next/image';
import Link from 'next/link';
import { RestaurantCard } from '@/features/restaurant/components/RestaurantCard';
import { useCatalogSearch } from '@/features/search/api/useCatalogSearch';
import { formatRubles } from '@/utils/formatRubles';
import type { CatalogSearchItem } from '@/shared/types/catalog-search.types';

type Props = {
  query: string;
  debouncedQuery: string;
};

function getDishImage(item: CatalogSearchItem) {
  if (item.image?.startsWith('/') && item.image !== '/url') return item.image;
  return item.category.image?.startsWith('/') && item.category.image !== '/url'
    ? item.category.image
    : null;
}

function DishResultCard({ item }: { item: CatalogSearchItem }) {
  const image = getDishImage(item);
  const startingPrice = item.variants[0]?.price;
  const restaurant = item.category.menu.restaurant;

  return (
    <Link
      role="listitem"
      href={`/restaurants/${restaurant.slug}/menu/${item.id}`}
      className="group flex min-h-36 min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:border-orange-300 hover:shadow-sm"
    >
      <div className="relative min-h-36 w-32 shrink-0 bg-[#fff4ee] sm:w-40">
        {image ? (
          <Image src={image} alt={item.name} fill sizes="(max-width: 640px) 128px, 160px" className="object-contain p-2 transition-transform group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl" aria-hidden="true">🍽️</div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-3 sm:p-4">
        <div className="min-w-0">
          <h3 className="line-clamp-2 font-semibold text-[#03081f]">{item.name}</h3>
          <p className="mt-1 truncate text-sm text-gray-500">{restaurant.name} · {item.category.name}</p>
          {item.description && <p className="mt-2 line-clamp-2 text-sm text-gray-600">{item.description}</p>}
        </div>
        {startingPrice !== undefined && (
          <p className="font-semibold text-[#03081f]">
            {item.variants.length > 1 ? 'от ' : ''}{formatRubles(startingPrice)}
          </p>
        )}
      </div>
    </Link>
  );
}

function SearchSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Загрузка результатов поиска">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="h-36 animate-pulse rounded-2xl bg-gray-100" />
      ))}
    </div>
  );
}

export function CatalogSearchResults({ query, debouncedQuery }: Props) {
  const normalizedQuery = query.trim();
  const isDebouncing = normalizedQuery !== debouncedQuery.trim();
  const search = useCatalogSearch(debouncedQuery);

  return (
    <section className="layout-bottom w-full" aria-live="polite">
      <h1 className="mb-5 text-2xl font-bold text-[#03081f] sm:text-3xl">
        {normalizedQuery.length < 2 ? 'Поиск по меню и ресторанам' : `Результаты поиска: «${normalizedQuery}»`}
      </h1>

      {normalizedQuery.length < 2 ? (
        <p className="rounded-2xl bg-gray-50 p-6 text-gray-600">Введите минимум две буквы, чтобы начать поиск.</p>
      ) : isDebouncing || search.isPending ? (
        <SearchSkeleton />
      ) : search.isError ? (
        <p role="alert" className="rounded-2xl bg-red-50 p-6 text-red-700">{search.error.message}</p>
      ) : !search.data?.restaurants.length && !search.data?.items.length ? (
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl bg-gradient-to-b from-orange-50 to-white px-6 py-12 text-center">
          <div className="relative mb-5 flex size-28 items-center justify-center rounded-full bg-white shadow-sm">
            <span className="text-6xl" role="img" aria-label="Лупа">🔎</span>
            <span className="absolute -right-1 -top-1 text-3xl" aria-hidden="true">✨</span>
          </div>
          <h2 className="text-xl font-bold text-[#03081f] sm:text-2xl">Ничего не удалось найти</h2>
          <p className="mt-2 text-gray-600">Попробуйте изменить запрос или поискать блюдо по названию.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {!!search.data.restaurants.length && (
            <section>
              <h2 className="mb-3 text-xl font-semibold text-[#03081f]">Рестораны</h2>
              <div role="list" className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {search.data.restaurants.map((restaurant) => (
                  <RestaurantCard key={restaurant.id} restaurant={restaurant} layout="grid" />
                ))}
              </div>
            </section>
          )}
          {!!search.data.items.length && (
            <section>
              <h2 className="mb-3 text-xl font-semibold text-[#03081f]">Блюда</h2>
              <div role="list" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {search.data.items.map((item) => <DishResultCard key={item.id} item={item} />)}
              </div>
            </section>
          )}
        </div>
      )}
    </section>
  );
}
