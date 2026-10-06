import { useQuery } from '@tanstack/react-query'
import { getCurrentUser } from '@/shared/api/auth'

export function useCurrentUser() {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: false,
  })
}
