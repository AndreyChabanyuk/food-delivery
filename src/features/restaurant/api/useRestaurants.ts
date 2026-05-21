import { getRestaurants } from '@/shared/api/restaurants'
import { useQuery } from '@tanstack/react-query'

export function useRestaurants(params?: {
    limit?: number
    offset?: number
}){
    
    return useQuery({
        queryKey: ['restaurants', params],
        queryFn: () => getRestaurants(params)
    })
}