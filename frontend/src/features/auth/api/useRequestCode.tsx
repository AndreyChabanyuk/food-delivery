import { requestCode } from '@/shared/api/request_code'
import { useMutation} from '@tanstack/react-query'

export function useRequestCode() {
	return useMutation({
     mutationFn: requestCode
	})
}
