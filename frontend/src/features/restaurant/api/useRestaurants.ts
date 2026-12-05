import { getMenuItem, getRestaurants } from '@/shared/api/restaurants'
import { useQuery } from '@tanstack/react-query'
import type { RestaurantCardData } from '@/shared/types/restaurant.types'

export type RestaurantListItem = RestaurantCardData

export function useRestaurants(params?: {
    limit?: number
    offset?: number
}, initialData?: RestaurantListItem[]){
    
    return useQuery<RestaurantListItem[]>({
        queryKey: ['restaurants', params],
        queryFn: () => getRestaurants(params),
        initialData,
    })
}

export function useMenuItem(restaurantSlug: string, itemId: string) {
    return useQuery({
        queryKey: ['menuItem', restaurantSlug, itemId],
        queryFn: () => getMenuItem(restaurantSlug, itemId),
        enabled: Boolean(restaurantSlug && itemId),
    })
}
