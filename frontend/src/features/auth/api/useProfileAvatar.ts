import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteAvatar, uploadAvatar } from '@/shared/api/auth'

export function useUploadAvatar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: uploadAvatar,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['currentUser'] }),
  })
}

export function useDeleteAvatar() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteAvatar,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['currentUser'] }),
  })
}
