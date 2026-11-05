import Image from 'next/image';
import Link from 'next/link';
import type { OrderCollection } from '@/shared/api/collections';
import { CollectionIcon } from './CollectionIcon';
import { formatRubles } from '@/utils/formatRubles';

type Props = { collection: OrderCollection };

export function CollectionCard({ collection }: Props) {
  return (
    <Link
      role="listitem"
      href={`/collections/${collection.slug}`}
      className="group flex h-[100px] w-[240px] shrink-0 snap-start items-center gap-3 overflow-hidden rounded-2xl border border-white/80 bg-white/90 px-3 py-2.5 shadow-sm transition-colors hover:bg-white sm:h-[105px] sm:w-[250px]"
    >
      <CollectionIcon name={collection.icon} className="size-9 shrink-0 text-[#ff8500]" />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="line-clamp-2 text-sm font-bold leading-tight text-[#10182e] sm:text-base">
          {collection.title}
        </span>
        <span className="truncate text-xs text-gray-600 sm:text-sm">до {formatRubles(collection.budget)}</span>
      </span>
      <span className="relative size-[68px] shrink-0">
        <span className="absolute inset-0 overflow-hidden rounded-full bg-orange-50">
          {collection.coverImage && (
            <Image
              src={collection.coverImage}
              alt=""
              fill
              sizes="68px"
              className="object-cover transition-transform duration-200 group-hover:scale-110"
            />
          )}
        </span>
        <span className="absolute -bottom-1 -right-1 z-10 flex size-6 items-center justify-center rounded-full border-2 border-white bg-[#ff8500] text-white">
          <span className="-mt-px text-lg leading-none">+</span>
        </span>
      </span>
    </Link>
  );
}
