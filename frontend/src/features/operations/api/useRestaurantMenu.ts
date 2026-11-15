import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { restaurantApi } from '../api';
import type { UpdateMenuItemInput } from '../api';

const restaurantMenuQueryKey = (restaurantId: string) => ['restaurantMenu', restaurantId] as const;

export function useRestaurantMenu(restaurantId: string) {
  return useQuery({
    queryKey: restaurantMenuQueryKey(restaurantId),
    queryFn: () => restaurantApi.getMenu(restaurantId),
    enabled: Boolean(restaurantId),
  });
}

export function useUpdateRestaurantMenuItem(restaurantId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, body }: { itemId: string; body: UpdateMenuItemInput }) =>
      restaurantApi.updateMenuItem(restaurantId, itemId, body),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: restaurantMenuQueryKey(restaurantId),
        }),
        queryClient.invalidateQueries({ queryKey: ['catalogSearch'] }),
      ]);
    },
  });
}
