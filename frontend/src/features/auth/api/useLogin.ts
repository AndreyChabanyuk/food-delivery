import { useMutation, useQueryClient } from '@tanstack/react-query'
import { login } from '@/shared/api/auth'

export function useLogin() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: login,
		onSuccess: (result) => queryClient.setQueryData(['currentUser'], result.user),
	})
}
