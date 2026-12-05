import Link from "next/link";
import type { CategoryListItem } from "@/features/categories/api/useCategories";
import { CategoryIcon } from "@/shared/ui/icons/Categories/CategoryIcon";

type Props = {
  category: CategoryListItem;
};

export function CategoryCard({ category }: Props) {
  const image =
    category.slug === "hinkali"
      ? "/images/categories/icons/khinkali.svg"
      : category.image;

  return (
    <Link
      href={`/categories/${category.slug}`}
      role="listitem"
      aria-label={`Перейти к ресторанам: ${category.name}`}
      className="group flex h-[150px] w-[276px] max-w-[276px] shrink-0 snap-start flex-col items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white px-3 text-center transition hover:border-gray-300 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
    >
      <CategoryIcon image={image} />
      <span className="line-clamp-2 text-base font-medium leading-5 text-secondBackground">
        {category.name}
      </span>
    </Link>
  );
}
