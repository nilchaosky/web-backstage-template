import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  batchDeleteDepartment,
  createDepartment,
  deleteDepartment,
  updateDepartment,
} from '@/modules/department/api'
import { departmentQueryKeys } from './query-keys'

export const useCreateDepartmentMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: departmentQueryKeys.all })
    },
  })
}

export const useUpdateDepartmentMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: departmentQueryKeys.all })
    },
  })
}

export const useDeleteDepartmentMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: departmentQueryKeys.all })
    },
  })
}

export const useBatchDeleteDepartmentMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: batchDeleteDepartment,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: departmentQueryKeys.all })
    },
  })
}
