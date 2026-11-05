import type { MenuItemSummary, RestaurantStatus } from "@/shared/types/menu.types";

export type CategoryListItem = {
  id: string;
  name: string;
  slug: string;
  image: string;
  position: number;
};

export type CategoryDetails = {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  restaurants: CategoryRestaurant[];
};

export type CategoryRestaurant = {
  id: string;
  name: string;
  slug: string;
  image: string;
  status: RestaurantStatus;
  items: MenuItemSummary[];
};
