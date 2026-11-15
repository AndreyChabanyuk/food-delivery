import { useMutation, useQueryClient } from '@tanstack/react-query'
import { logout } from '@/shared/api/auth'
import { useCartStore } from '@/features/cart/store/cart.store'

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: logout,
		onSuccess: () => {
			useCartStore.getState().replaceItems([], null)
			queryClient.setQueryData(['currentUser'], null)
			queryClient.invalidateQueries({ queryKey: ['currentUser'] })
		},
  })
}
