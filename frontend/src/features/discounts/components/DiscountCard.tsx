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
      className="group relative flex h-[154px] w-[168px] shrink-0 snap-start flex-col overflow-hidden rounded-xl bg-[#fff1f1] px-3 pb-2.5 pt-2 transition-colors hover:bg-[#ffe8e8] sm:h-[164px] sm:w-[188px]"
      title={`${promotion.name} — ${promotion.restaurant.name}`}
    >
      <span className="absolute left-2 top-2 z-10 rounded-md bg-[#ff4d5a] px-2 py-0.5 text-xs font-bold text-white">
        -{promotion.discountPercent}%
      </span>
      <div className="relative mb-1 h-[88px] w-full shrink-0">
        {promotion.image ? (
          <Image
            src={promotion.image}
            alt={promotion.name}
            fill
            sizes="188px"
            className="object-contain transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm font-semibold text-gray-400">
            {promotion.restaurant.name}
          </div>
        )}
      </div>
      <span className="truncate text-xs font-medium text-[#03081f]">
        {promotion.name}
      </span>
      <span className="mt-auto flex items-baseline gap-2 text-xs">
        <span className="font-bold text-[#d92f3d]">{formatRubles(promotion.discountedPrice)}</span>
        <span className="text-[10px] text-gray-400 line-through">
          {formatRubles(promotion.originalPrice)}
        </span>
      </span>
    </Link>
  );
}
