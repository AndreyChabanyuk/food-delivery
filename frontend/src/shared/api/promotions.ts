export type FeaturedPromotion = {
  id: string;
  name: string;
  image: string | null;
  variantId: string;
  variantName: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercent: number;
  promotionName: string;
  startsAt: string;
  endsAt: string;
  restaurant: {
    id: string;
    name: string;
    slug: string;
  };
};

export async function getFeaturedPromotions(): Promise<FeaturedPromotion[]> {
  const response = await fetch('/api/promotions/featured');
  if (!response.ok) {
    throw new Error('Не удалось загрузить скидки');
  }
  return response.json();
}
