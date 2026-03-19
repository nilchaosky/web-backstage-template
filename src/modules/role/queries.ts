import type { QueryClient } from '@tanstack/react-query'
import { getRoleById, getRoleListPage } from '@/modules/role/api'
import type { GetRoleListPageRequest } from '@/modules/role/contracts'
import { roleQueryKeys } from './query-keys'

export const fetchRoleListPage = async (
  queryClient: QueryClient,
  params: GetRoleListPageRequest
) => {
  return queryClient.fetchQuery({
    queryKey: roleQueryKeys.list(params),
    queryFn: () => getRoleListPage(params),
  })
}

export const fetchRoleDetail = async (queryClient: QueryClient, id: string) => {
  return queryClient.fetchQuery({
    queryKey: roleQueryKeys.detail(id),
    queryFn: () => getRoleById(id),
  })
}
