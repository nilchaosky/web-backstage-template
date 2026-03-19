import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  batchDeletePosition,
  createPosition,
  deletePosition,
  updatePosition,
} from '@/modules/position/api'
import { positionQueryKeys } from './query-keys'

export const useCreatePositionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createPosition,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: positionQueryKeys.all })
    },
  })
}

export const useUpdatePositionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updatePosition,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: positionQueryKeys.all })
    },
  })
}

export const useDeletePositionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deletePosition,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: positionQueryKeys.all })
    },
  })
}

export const useBatchDeletePositionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: batchDeletePosition,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: positionQueryKeys.all })
    },
  })
}
