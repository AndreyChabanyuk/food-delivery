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
  catalogVersion?: number;
  ingredients?: MenuItemIngredient[];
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
  nutritionIsEstimate: boolean;
};

export type MenuItemIngredient = {
  id: string;
  name: string;
  position: number;
  isRequired: boolean;
  canRemove: boolean;
  gramsPerReferenceServing: number;
  proteinPerReferenceServing: number;
  fatPerReferenceServing: number;
  carbsPerReferenceServing: number;
  caloriesPerReferenceServing: number;
  nutritionIsEstimate: boolean;
};

export type MenuItemDetails = Omit<MenuItemSummary, "variants"> & {
  catalogVersion: number;
  ingredients: MenuItemIngredient[];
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
