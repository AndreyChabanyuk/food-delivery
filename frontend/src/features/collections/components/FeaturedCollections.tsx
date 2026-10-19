'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Heading from '@/shared/ui/Heading';
import ArrowRightIcon from '@/shared/ui/icons/ArrowRightIcon';
import { useFeaturedCollections } from '@/features/collections/api/useCollections';
import { CollectionCard } from './CollectionCard';
import { CollectionIcon } from './CollectionIcon';

export function FeaturedCollections() {
  const { data, isLoading } = useFeaturedCollections();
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
    <section className="layout-bottom w-full max-w-350 rounded-2xl bg-gradient-to-r from-[#fff4ee] via-[#fff8f6] to-[#fff1f3] px-3 py-3 sm:px-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <CollectionIcon name="basket" className="mt-0.5 size-7 shrink-0 text-[#ff8500]" />
          <div className="min-w-0">
            <Heading level="h2" className="text-base font-bold leading-tight sm:text-lg">
              Соберём заказ под вашу задачу
            </Heading>
            <p className="mt-1 hidden text-xs text-gray-600 sm:block">
              Готовые подборки блюд из меню заведений — с составом и суммой заказа.
            </p>
          </div>
        </div>
        <Link
          href="/collections"
          className="flex shrink-0 items-center gap-1 pt-0.5 text-[11px] font-semibold text-secondary hover:text-orange-700 sm:text-xs"
        >
          Смотреть все <ArrowRightIcon color="#FC8A06" width={13} height={13} />
        </Link>
      </div>

      <div className="relative">
        <div ref={railRef} role="list" aria-label="Готовые подборки заказов" className="hide-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth pb-1">
          {isLoading
            ? Array.from({ length: 5 }, (_, index) => <div key={index} className="h-[78px] w-[190px] shrink-0 animate-pulse rounded-xl bg-white/80 sm:w-[208px]" />)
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
    </section>
  );
}
