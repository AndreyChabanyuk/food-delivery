import { getRestaurants } from '@/shared/api/restaurants'
import { Restaurant } from '@prisma/client'
import { useQuery } from '@tanstack/react-query'

export function useRestaurants(params?: {
    limit?: number
    offset?: number
}){
    
    return useQuery<Restaurant[]>({
        queryKey: ['restaurants', params],
        queryFn: () => getRestaurants(params)
    })
}