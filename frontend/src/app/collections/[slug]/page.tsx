'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useCollection } from '@/features/collections/api/useCollections';
import { useCartStore } from '@/features/cart/store/cart.store';
import type { CollectionNutritionValues, CollectionOffer } from '@/shared/api/collections';
import Heading from '@/shared/ui/Heading';
import { formatRubles } from '@/utils/formatRubles';

export default function CollectionDetailsPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { data, isLoading, isError } = useCollection(slug);
  const addItems = useCartStore((state) => state.addItems);
  const [added, setAdded] = useState(false);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const selectedOffer: CollectionOffer | undefined = data
    ? data.offers.find((offer) => offer.id === selectedOfferId) ??
      data.offers[0] ?? {
        id: 'legacy',
        position: 0,
        totalPrice: data.totalPrice,
        restaurant: data.restaurant,
        items: data.items,
      }
    : undefined;

  const addCollectionToCart = () => {
    if (!selectedOffer?.items.length) return;

    addItems(selectedOffer.items.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
      modifiers: [],
      removedIngredients: [],
      catalogVersion: item.catalogVersion,
      price: item.unitPrice,
      name: item.name,
      variantName: item.variantName,
      image: getValidImageSource(item.image),
    })));
    setAdded(true);
  };

  if (isLoading) return <div className="py-10 text-center text-gray-500">Загружаем состав подборки…</div>;
  if (isError || !data) return <div className="py-10 text-center text-gray-600">Не удалось найти эту подборку.</div>;

  const coverImage = getValidImageSource(data.coverImage)
    ?? data.items.map((item) => getValidImageSource(item.image)).find((image) => image !== null)
    ?? data.offers.flatMap((offer) => offer.items)
      .map((item) => getValidImageSource(item.image))
      .find((image) => image !== null);

  return (
    <main className="mx-auto w-full max-w-3xl py-4">
      <Link href="/collections" className="mb-5 inline-flex text-sm font-medium text-secondary hover:underline">
        ← Все подборки
      </Link>
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="collection-hero-layout">
          <div className="collection-hero-copy flex min-w-0 flex-col items-start gap-2">
            <Heading level="h1" className="text-2xl font-bold sm:text-3xl">{data.title}</Heading>
            <p className="max-w-prose text-sm text-gray-700">{data.description}</p>
            {data.nutrition && (
              <div className="mt-3 grid w-full gap-3 sm:mt-4">
                <NutritionSummary label="На 100 г" values={data.nutrition.per100g} />
                <NutritionSummary label="На порцию" values={data.nutrition.perServing} />
              </div>
            )}
          </div>
          {coverImage && (
            <div className="collection-hero-photo">
              <div className="collection-hero-photo-frame">
                <Image src={coverImage} alt={data.title} fill priority sizes="(min-width: 700px) 35vw, 80vw" style={{ objectFit: 'contain' }} />
              </div>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 flex-1">
              {data.offers.length > 1 && selectedOffer ? (
                <label className="block max-w-md">
                  <span className="mb-2 block text-sm font-semibold">Выберите заведение</span>
                  <select
                    value={selectedOffer.id}
                    onChange={(event) => {
                      setSelectedOfferId(event.target.value);
                      setAdded(false);
                    }}
                    className="min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  >
                    {data.offers.map((offer) => (
                      <option key={offer.id} value={offer.id}>
                        {offer.restaurant.name} — {formatRubles(offer.totalPrice)}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <p className="text-xs text-gray-500">Подборка из меню</p>
              )}
              {selectedOffer && (
                <div className="mt-3 flex items-center gap-2">
                  <div className="relative size-9 shrink-0 overflow-hidden rounded-lg bg-gray-50">
                    <Image src={selectedOffer.restaurant.image} alt="" fill sizes="36px" className="object-contain" />
                  </div>
                  <Link href={`/restaurants/${selectedOffer.restaurant.slug}`} className="font-semibold text-secondary hover:underline">
                    {selectedOffer.restaurant.name}
                  </Link>
                </div>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Расчётная сумма</p>
              <p className="text-xl font-bold">{formatRubles(selectedOffer?.totalPrice ?? data.totalPrice)}</p>
              <p className="text-xs text-gray-500">Бюджет: до {formatRubles(data.budget)}</p>
            </div>
          </div>

          <ul className="divide-y divide-gray-100">
            {selectedOffer?.items.map((item) => {
              const imageSource = getValidImageSource(item.image);

              return (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-gray-50">
                    {imageSource && <Image src={imageSource} alt="" fill sizes="56px" className="object-contain" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.variantName} · {item.quantity} шт.</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold">{formatRubles(item.lineTotal)}</p>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={addCollectionToCart}
            disabled={!selectedOffer?.items.length}
            className="mt-5 flex min-h-12 w-full items-center justify-center rounded-xl bg-[#ff8500] px-4 text-center font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {added ? 'Добавить набор ещё раз' : 'Добавить весь набор в корзину'}
          </button>
          {added && (
            <p role="status" className="mt-2 text-center text-sm font-medium text-green-700">
              Набор из заведения «{selectedOffer?.restaurant.name}» добавлен в корзину: {selectedOffer?.items.length} {selectedOffer?.items.length === 1 ? 'позиция' : 'позиций'}.
            </p>
          )}
          {selectedOffer && <Link href={`/restaurants/${selectedOffer.restaurant.slug}`} className="mt-3 flex min-h-11 items-center justify-center rounded-xl border border-orange-200 px-4 text-center font-semibold text-[#b85f00] transition-colors hover:bg-orange-50">
            Открыть меню заведения
          </Link>}
          <p className="mt-3 text-center text-xs text-gray-500">
            Состав и сумма рассчитаны по текущим ценам меню. Чтобы изменить состав, откройте меню заведения.
          </p>
        </div>
      </div>
    </main>
  );
}

function NutritionSummary({ label, values }: { label: string; values: CollectionNutritionValues }) {
  const format = (value: number) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(value);
  const metrics = [
    { label: 'Белки', value: `${format(values.protein)} г` },
    { label: 'Жиры', value: `${format(values.fat)} г` },
    { label: 'Углеводы', value: `${format(values.carbs)} г` },
    { label: 'Калории', value: `${format(values.calories)} ккал` },
  ];

  return (
    <div className="w-full rounded-xl bg-white/75 px-3 py-2.5">
      <p className="mb-2 text-xs font-semibold text-gray-700">{label}</p>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-gray-600">
        {metrics.map((metric) => (
          <div key={metric.label} className="min-w-0">
            <dt className="truncate">{metric.label}</dt>
            <dd className="mt-0.5 font-semibold text-gray-900">{metric.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function getValidImageSource(image: string | null): string | null {
  const source = image?.trim();
  if (!source) return null;

  const isLocalImage = source.startsWith('/') && !source.startsWith('//');
  const isHttpImage = /^https?:\/\//i.test(source);

  return isLocalImage || isHttpImage ? source : null;
}
