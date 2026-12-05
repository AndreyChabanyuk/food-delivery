import { useQuery } from '@tanstack/react-query';
import { getFeaturedPromotions } from '@/shared/api/promotions';
import type { FeaturedPromotion } from '@/shared/api/promotions';

export function useFeaturedPromotions(initialData?: FeaturedPromotion[]) {
  return useQuery({
    queryKey: ['featuredPromotions'],
    queryFn: getFeaturedPromotions,
    initialData,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}
