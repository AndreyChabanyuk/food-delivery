import { useQuery } from '@tanstack/react-query';
import { getFeaturedPromotions } from '@/shared/api/promotions';

export function useFeaturedPromotions() {
  return useQuery({
    queryKey: ['featuredPromotions'],
    queryFn: getFeaturedPromotions,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}
