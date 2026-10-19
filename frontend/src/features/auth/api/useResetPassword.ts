import { useMutation, useQueryClient } from '@tanstack/react-query'
import { resetPassword } from '@/shared/api/auth'

export function useResetPassword() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: resetPassword,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['currentUser'] }),
  })
}
