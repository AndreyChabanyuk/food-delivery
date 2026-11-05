import Image from 'next/image';
import Link from 'next/link';
import type { FeaturedPromotion } from '@/shared/api/promotions';
import { formatRubles } from '@/utils/formatRubles';

type Props = {
  promotion: FeaturedPromotion;
};

export function DiscountCard({ promotion }: Props) {
  return (
    <Link
      href={`/restaurants/${promotion.restaurant.slug}`}
      role="listitem"
      className="group relative flex h-[200px] w-[220px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-[#fff1f1] px-4 pb-3 pt-3 transition-colors hover:bg-[#ffe8e8] sm:h-[210px] sm:w-[250px]"
      title={`${promotion.name} — ${promotion.restaurant.name}`}
    >
      <span className="absolute left-3 top-3 z-10 rounded-lg bg-[#ff4d5a] px-2.5 py-1 text-sm font-bold text-white">
        -{promotion.discountPercent}%
      </span>
      <div className="relative mb-1 h-[112px] w-full shrink-0 sm:h-[118px]">
        {promotion.image ? (
          <Image
            src={promotion.image}
            alt={promotion.name}
            fill
            sizes="250px"
            className="object-contain transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-base font-semibold text-gray-400">
            {promotion.restaurant.name}
          </div>
        )}
      </div>
      <span className="truncate text-sm font-medium text-[#03081f] sm:text-base">
        {promotion.name}
      </span>
      <span className="mt-auto flex items-baseline gap-2 text-sm">
        <span className="font-bold text-[#d92f3d]">{formatRubles(promotion.discountedPrice)}</span>
        <span className="text-xs text-gray-400 line-through">
          {formatRubles(promotion.originalPrice)}
        </span>
      </span>
    </Link>
  );
}
