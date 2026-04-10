import { getRestaurants } from '@/shared/api/restaurants'
import { useQuery } from '@tanstack/react-query'

export function useRestaurants(){
    return useQuery({
        queryKey: ['restaurants'],
        queryFn: getRestaurants
    })
}