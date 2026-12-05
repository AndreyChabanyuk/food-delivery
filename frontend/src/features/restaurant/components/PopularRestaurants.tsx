"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRestaurants } from "@/features/restaurant/api/useRestaurants";
import Heading from "@/shared/ui/Heading";
import { RestaurantCard } from "@/features/restaurant/components/RestaurantCard";
import ArrowRightIcon from "@/shared/ui/icons/ArrowRightIcon";
import type { RestaurantCardData } from "@/shared/types/restaurant.types";

export function PopularRestaurants({ initialData }: { initialData?: RestaurantCardData[] }) {
  const { data, isLoading } = useRestaurants({ limit: 5 }, initialData);
  const railRef = useRef<HTMLDivElement>(null);

  // const scrollNext = () => {
  //   railRef.current?.scrollBy({ left: 220, behavior: "smooth" });
  // };

  return (
    <section className="layout-bottom w-full">
      <div className="mb-3 flex items-center justify-between gap-4">
        <Heading level="h2" className="text-lg font-bold sm:text-xl">
          Популярные рестораны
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
          aria-label="Список популярных ресторанов"
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {isLoading
            ? Array.from({ length: 5 }, (_, index) => (
                <div
                  key={index}
                  className="h-42 w-[360px] shrink-0 animate-pulse snap-start rounded-2xl border border-gray-200 bg-gray-100"
                />
              ))
            : data?.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
        </div>

        {/* {!isLoading && (data?.length ?? 0) > 1 && (
          <>
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent" />
            <button
              type="button"
              onClick={scrollNext}
              aria-label="Показать следующие рестораны"
              className="absolute right-1 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-secondBackground shadow-sm transition hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            >
              <ArrowRightIcon color="#03081F" width={15} height={15} />
            </button>
          </>
        )} */}
      </div>
    </section>
  );
}
