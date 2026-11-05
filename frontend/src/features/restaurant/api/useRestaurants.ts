import { getMenuItem, getRestaurants } from '@/shared/api/restaurants'
import type { Cuisine, Restaurant } from '@prisma/client'
import { useQuery } from '@tanstack/react-query'

export type RestaurantListItem = Restaurant & {
    cuisines: Cuisine[]
    rating: number | null
    ratingCount: number
    deliveryMinMinutes: number
    deliveryMaxMinutes: number
    tags: string[]
}

export function useRestaurants(params?: {
    limit?: number
    offset?: number
}){
    
    return useQuery<RestaurantListItem[]>({
        queryKey: ['restaurants', params],
        queryFn: () => getRestaurants(params)
    })
}

export function useMenuItem(restaurantSlug: string, itemId: string) {
    return useQuery({
        queryKey: ['menuItem', restaurantSlug, itemId],
        queryFn: () => getMenuItem(restaurantSlug, itemId),
        enabled: Boolean(restaurantSlug && itemId),
    })
}
