'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Heading from '@/shared/ui/Heading';
import ArrowRightIcon from '@/shared/ui/icons/ArrowRightIcon';
import { useFeaturedPromotions } from '@/features/discounts/api/usePromotions';
import { DiscountCard } from './DiscountCard';
import type { FeaturedPromotion } from '@/shared/api/promotions';

function formatRemaining(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  return `${days} д ${twoDigits(hours)}:${twoDigits(minutes)}:${twoDigits(seconds)}`;
}

export function PopularDiscounts({ initialData }: { initialData?: FeaturedPromotion[] }) {
  const { data, isLoading } = useFeaturedPromotions(initialData);
  const railRef = useRef<HTMLDivElement>(null);
  const [canScrollPrevious, setCanScrollPrevious] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const endsAt = useMemo(() => {
    if (!data?.length) return null;
    return Math.min(...data.map((item) => new Date(item.endsAt).getTime()));
  }, [data]);

  useEffect(() => {
    if (endsAt === null) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [endsAt]);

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
    railRef.current?.scrollBy({
      left: direction * (railRef.current.clientWidth * 0.8),
      behavior: 'smooth',
    });
  };

  if (!isLoading && !data?.length) return null;

  return (
    <section className="layout-bottom w-full">
      
      
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Heading level="h2" className="text-lg font-bold sm:text-xl">
          Скидки до 50%
        </Heading>
        {endsAt !== null && (
          <p className="text-xs font-medium text-gray-500 sm:text-sm">
            До конца акции: <span className="text-[#d92f3d]">{formatRemaining(endsAt - now)}</span>
          </p>
        )}
      </div>

      <div className="relative">
        <div
          ref={railRef}
          role="list"
          aria-label="Блюда со скидкой"
          className="hide-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth pb-1"
        >
          {isLoading
            ? Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                className="h-[200px] w-[220px] shrink-0 animate-pulse snap-start rounded-2xl bg-[#fff1f1] sm:h-[210px] sm:w-[250px]"
                />
              ))
            : data?.map((promotion) => (
                <DiscountCard key={promotion.id} promotion={promotion} />
              ))}
        </div>

        {!isLoading && canScrollPrevious && (
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Предыдущие скидки"
            className="absolute left-0 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm"
          >
            <span className="rotate-180"><ArrowRightIcon color="#03081F" width={15} height={15} /></span>
          </button>
        )}
        {!isLoading && canScrollNext && (
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Следующие скидки"
            className="absolute right-0 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm"
          >
            <ArrowRightIcon color="#03081F" width={15} height={15} />
          </button>
        )}
      </div>
    </section>
  );
}
