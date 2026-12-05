'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Heading from '@/shared/ui/Heading';
import ArrowRightIcon from '@/shared/ui/icons/ArrowRightIcon';
import { useFeaturedCollections } from '@/features/collections/api/useCollections';
import { CollectionCard } from './CollectionCard';
import type { OrderCollection } from '@/shared/api/collections';

export function FeaturedCollections({ initialData }: { initialData?: OrderCollection[] }) {
  const { data, isLoading } = useFeaturedCollections(initialData);
  const railRef = useRef<HTMLDivElement>(null);
  const [canScrollPrevious, setCanScrollPrevious] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const maxScrollLeft = rail.scrollWidth - rail.clientWidth;
    setCanScrollPrevious(rail.scrollLeft > 1);
    setCanScrollNext(maxScrollLeft - rail.scrollLeft > 1);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    updateScrollButtons();
    rail.addEventListener('scroll', updateScrollButtons, { passive: true });
    const observer = new ResizeObserver(updateScrollButtons);
    observer.observe(rail);
    return () => {
      rail.removeEventListener('scroll', updateScrollButtons);
      observer.disconnect();
    };
  }, [data, isLoading, updateScrollButtons]);

  const scrollRail = (direction: -1 | 1) => {
    const rail = railRef.current;
    rail?.scrollBy({ left: direction * rail.clientWidth * 0.8, behavior: 'smooth' });
  };

  if (!isLoading && !data?.length) return null;

  return (
    <section className="layout-bottom w-full">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Heading level="h2" className="text-lg font-bold sm:text-xl">
          Соберём заказ под вашу задачу
        </Heading>
        <Link
          href="/collections"
          className="flex shrink-0 items-center gap-1 text-xs font-semibold text-secondary hover:text-orange-700 sm:text-sm"
        >
          Смотреть все <ArrowRightIcon color="#FC8A06" width={15} height={15} />
        </Link>
      </div>

      <div className="rounded-2xl bg-gradient-to-r from-[#fff4ee] via-[#fff8f6] to-[#fff1f3] px-3 py-3 sm:px-4">
        <p className="mb-3 hidden text-xs text-gray-600 sm:block">
          Готовые подборки блюд из меню заведений — с составом и суммой заказа.
        </p>
        <div className="relative">
          <div ref={railRef} role="list" aria-label="Готовые подборки заказов" className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1">
            {isLoading
              ? Array.from({ length: 5 }, (_, index) => <div key={index} className="h-[150px] w-[276px] shrink-0 animate-pulse rounded-2xl bg-white/80" />)
              : data?.map((collection) => <CollectionCard key={collection.id} collection={collection} />)}
          </div>
          {!isLoading && canScrollPrevious && (
            <button type="button" onClick={() => scrollRail(-1)} aria-label="Предыдущие подборки" className="absolute left-0 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm">
              <span className="rotate-180"><ArrowRightIcon color="#10182e" width={14} height={14} /></span>
            </button>
          )}
          {!isLoading && canScrollNext && (
            <button type="button" onClick={() => scrollRail(1)} aria-label="Следующие подборки" className="absolute right-0 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm">
              <ArrowRightIcon color="#10182e" width={14} height={14} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
