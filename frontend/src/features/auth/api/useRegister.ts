import { useMutation } from '@tanstack/react-query'
import { register } from '@/shared/api/auth'

export function useRegister() {
  return useMutation({ mutationFn: register })
}
