import { useMutation } from '@tanstack/react-query'
import { requestPasswordReset } from '@/shared/api/auth'

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: requestPasswordReset })
}
