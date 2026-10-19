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
      className="group flex h-[78px] w-[190px] shrink-0 snap-start items-center gap-2 overflow-hidden rounded-xl border border-white/80 bg-white/90 px-2.5 py-2 shadow-sm transition-colors hover:bg-white sm:w-[208px]"
    >
      <CollectionIcon name={collection.icon} className="size-7 shrink-0 text-[#ff8500]" />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="line-clamp-2 text-[11px] font-bold leading-tight text-[#10182e] sm:text-xs">
          {collection.title}
        </span>
        <span className="truncate text-[10px] text-gray-600">до {formatRubles(collection.budget)}</span>
      </span>
      <span className="relative size-[54px] shrink-0 overflow-hidden rounded-full bg-orange-50">
        {collection.coverImage && (
          <Image
            src={collection.coverImage}
            alt=""
            fill
            sizes="54px"
            className="object-cover transition-transform duration-200 group-hover:scale-110"
          />
        )}
        <span className="absolute bottom-0 right-0 flex size-5 items-center justify-center rounded-full border-2 border-white bg-[#ff8500] text-white">
          <span className="-mt-px text-base leading-none">+</span>
        </span>
      </span>
    </Link>
  );
}
