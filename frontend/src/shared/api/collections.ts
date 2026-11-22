export type CollectionOffer = {
  id: string;
  position: number;
  totalPrice: number;
  restaurant: {
    id: string;
    name: string;
    slug: string;
    image: string;
  };
  items: {
    id: string;
    variantId: string;
    name: string;
    variantName: string;
    image: string | null;
    catalogVersion: number;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
};

export type CollectionNutritionValues = {
  protein: number;
  fat: number;
  carbs: number;
  calories: number;
};

export type CollectionNutrition = {
  per100g: CollectionNutritionValues;
  perServing: CollectionNutritionValues;
};

export type OrderCollection = {
  id: string;
  slug: string;
  title: string;
  description: string;
  budget: number;
  totalPrice: number;
  icon: string;
  coverImage: string | null;
  nutrition: CollectionNutrition | null;
  position: number;
  restaurant: {
    id: string;
    name: string;
    slug: string;
    image: string;
  };
  items: {
    id: string;
    variantId: string;
    name: string;
    variantName: string;
    image: string | null;
    catalogVersion: number;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  offers: CollectionOffer[];
};

export async function getFeaturedCollections(): Promise<OrderCollection[]> {
  const response = await fetch('/api/collections/featured');
  if (!response.ok) throw new Error('Не удалось загрузить подборки');
  return response.json();
}

export async function getCollection(slug: string): Promise<OrderCollection> {
  const response = await fetch(`/api/collections/${encodeURIComponent(slug)}`);
  if (!response.ok) throw new Error('Не удалось загрузить подборку');
  return response.json();
}
