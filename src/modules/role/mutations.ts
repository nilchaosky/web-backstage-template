import { useMutation, useQueryClient } from '@tanstack/react-query'
import { batchDeleteRole, createRole, deleteRole } from '@/modules/role/api'
import { roleQueryKeys } from './query-keys'

export const useCreateRoleMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createRole,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: roleQueryKeys.all })
    },
  })
}

export const useDeleteRoleMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteRole,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: roleQueryKeys.all })
    },
  })
}

export const useBatchDeleteRoleMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: batchDeleteRole,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: roleQueryKeys.all })
    },
  })
}
