import Link from "next/link";
import type { CategoryListItem } from "@/features/categories/api/useCategories";
import { CategoryIcon } from "@/shared/ui/icons/Categories/CategoryIcon";

type Props = {
  category: CategoryListItem;
};

export function CategoryCard({ category }: Props) {
  return (
    <Link
      href="/restaurants"
      role="listitem"
      aria-label={`Перейти к ресторанам: ${category.name}`}
      className="group flex h-[100px] w-[184px] max-w-[184px] shrink-0 snap-start flex-col items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-1.5 text-center transition hover:border-gray-300 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
    >
      <CategoryIcon image={category.image} />
      <span className="line-clamp-2 text-[11px] font-medium leading-3.5 text-secondBackground">
        {category.name}
      </span>
    </Link>
  );
}
