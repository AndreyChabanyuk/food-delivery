"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePopularCategories } from "@/features/categories/api/useCategories";
import { CategoryCard } from "@/features/categories/components/CategoryCard";
import Heading from "@/shared/ui/Heading";
import ArrowRightIcon from "@/shared/ui/icons/ArrowRightIcon";

export function PopularCategories() {
  const { data, isLoading } = usePopularCategories({ limit: 20 });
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
    rail.addEventListener("scroll", updateScrollButtons, { passive: true });

    const resizeObserver = new ResizeObserver(updateScrollButtons);
    resizeObserver.observe(rail);

    return () => {
      rail.removeEventListener("scroll", updateScrollButtons);
      resizeObserver.disconnect();
    };
  }, [data, isLoading, updateScrollButtons]);

  const scrollRail = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;

    rail.scrollBy({
      left: direction * rail.clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  return (
    <section className="layout-bottom w-full max-w-350">
      <div className="mb-3 flex items-center justify-between gap-4">
        <Heading level="h2" className="text-lg font-bold sm:text-xl">
          Популярные категории
        </Heading>
        <Link
          href="/restaurants"
          className="flex shrink-0 items-center gap-1 text-xs font-semibold text-secondary transition hover:text-orange-700 sm:text-sm"
        >
          Смотреть все
          <ArrowRightIcon color="#FC8A06" width={14} height={14} />
        </Link>
      </div>

      <div className="relative">
        <div
          ref={railRef}
          role="list"
          aria-label="Популярные категории"
          className="hide-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth pb-1"
        >
          {isLoading
            ? Array.from({ length: 10 }, (_, index) => (
                <div
                  key={index}
                  className="h-[100px] w-[84px] min-w-[84px] shrink-0 animate-pulse snap-start rounded-xl bg-[#f1f2f4]"
                />
              ))
            : data?.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
        </div>

        {!isLoading && canScrollPrevious && (
          <>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-white to-transparent" />
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label="Показать предыдущие категории"
              className="absolute left-0 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-secondBackground shadow-sm transition hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              <span className="rotate-180">
                <ArrowRightIcon color="#03081F" width={15} height={15} />
              </span>
            </button>
          </>
        )}

        {!isLoading && canScrollNext && (
          <>
            <div className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-white to-transparent" />
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Показать следующие категории"
              className="absolute right-0 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-secondBackground shadow-sm transition hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              <ArrowRightIcon color="#03081F" width={15} height={15} />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
