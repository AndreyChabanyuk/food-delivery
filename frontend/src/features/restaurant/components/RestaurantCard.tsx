import Link from "next/link";
import type { RestaurantListItem } from "@/features/restaurant/api/useRestaurants";
import { RestaurantLogoIcon } from "@/shared/ui/icons/Restaurants/RestaurantLogoIcon";
import { StarIcon } from "@/shared/ui/icons/Restaurants/StarIcon";
import { DeliveryTimeIcon } from "@/shared/ui/icons/Restaurants/DeliveryTimeIcon";

type Props = {
  restaurant: RestaurantListItem;
  layout?: "carousel" | "grid";
};

function formatReviewCount(count: number) {
  return count >= 1000 ? `${Math.floor(count / 1000)}k` : String(count);
}

export function RestaurantCard({ restaurant, layout = "carousel" }: Props) {
  const tags =
    restaurant.tags.length > 0
      ? restaurant.tags
      : restaurant.cuisines.map((cuisine) => cuisine.name);

  return (
    <Link
      href={`/restaurants/${restaurant.slug}`}
      role="listitem"
      className={`group flex h-42 ${layout === "grid" ? "w-full min-w-0" : "w-[360px] shrink-0 snap-start"} flex-col justify-between overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 transition hover:border-gray-300 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary`}
    >
      <div className="flex min-w-0 items-center gap-4">
        <RestaurantLogoIcon name={restaurant.name} image={restaurant.image} />
        <div className="min-w-0 flex-1">
          <h3
            className="truncate text-xl font-semibold leading-7 text-secondBackground"
            title={restaurant.name}
          >
            {restaurant.name}
          </h3>
          <div className="mt-2 flex min-w-0 items-center gap-2 text-lg leading-6 text-gray-500">
            <StarIcon className="size-5 shrink-0 text-amber-400" />
            {restaurant.rating != null ? (
              <>
                <span className="shrink-0 font-medium text-secondBackground">
                  {restaurant.rating.toFixed(1)}
                </span>
                <span className="truncate">
                  ({formatReviewCount(restaurant.ratingCount)})
                </span>
              </>
            ) : (
              <span className="truncate">Пока без оценок</span>
            )}
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-lg leading-6 text-gray-500">
            <DeliveryTimeIcon className="size-5 shrink-0" />
            <span className="truncate">
              {restaurant.deliveryMinMinutes}–{restaurant.deliveryMaxMinutes} мин
            </span>
          </div>
        </div>
      </div>
      <p className="truncate text-lg leading-6 text-gray-500" title={tags.join(" · ")}>
        {tags.join(" · ")}
      </p>
    </Link>
  );
}
