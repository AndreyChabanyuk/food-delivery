import type { RestaurantCardData } from './restaurant.types';

export type MenuTasteProfile = 'SWEET' | 'SAVORY' | 'NEUTRAL';

export type CatalogSearchItem = {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  tasteProfile: MenuTasteProfile;
  variants: { id: string; name: string; price: number }[];
  category: {
    name: string;
    image: string | null;
    menu: { restaurant: { name: string; slug: string } };
  };
};

export type CatalogSearchResults = {
  restaurants: RestaurantCardData[];
  items: CatalogSearchItem[];
};
