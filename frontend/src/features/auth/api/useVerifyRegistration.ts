import { useMutation } from '@tanstack/react-query'
import { confirmRegistration } from '@/shared/api/auth'

export function useVerifyRegistration() {
	return useMutation({ mutationFn: confirmRegistration })
}
