import type { QueryClient } from '@tanstack/react-query'
import { getPositionById, getPositionListPage } from '@/modules/position/api'
import type { GetPositionListPageRequest } from '@/modules/position/contracts'
import { positionQueryKeys } from './query-keys'

export const fetchPositionListPage = async (
  queryClient: QueryClient,
  params: GetPositionListPageRequest
) => {
  return queryClient.fetchQuery({
    queryKey: positionQueryKeys.list(params),
    queryFn: () => getPositionListPage(params),
  })
}

export const fetchPositionDetail = async (queryClient: QueryClient, id: string) => {
  return queryClient.fetchQuery({
    queryKey: positionQueryKeys.detail(id),
    queryFn: () => getPositionById(id),
  })
}
