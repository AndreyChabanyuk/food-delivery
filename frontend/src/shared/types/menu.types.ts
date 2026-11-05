export type RestaurantStatus = "OPEN" | "CLOSED" | "BUSY" | "OFFLINE";

export type MenuItemVariantSummary = {
  id: string;
  name: string;
  price: number;
};

export type MenuItemSummary = {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  variants: MenuItemVariantSummary[];
};

export type MenuItemVariantDetails = MenuItemVariantSummary & {
  proteinPer100g: number | null;
  fatPer100g: number | null;
  carbsPer100g: number | null;
  caloriesPer100g: number | null;
  proteinPerServing: number | null;
  fatPerServing: number | null;
  carbsPerServing: number | null;
  caloriesPerServing: number | null;
  servingGrams: number | null;
  nutritionSourceUrl: string | null;
};

export type MenuItemDetails = Omit<MenuItemSummary, "variants"> & {
  category: {
    name: string;
    image: string | null;
    menu: {
      restaurant: {
        name: string;
        slug: string;
      };
    };
  };
  variants: MenuItemVariantDetails[];
};
