import type { QueryClient } from '@tanstack/react-query'
import { getUserById, getUserListPage } from '@/modules/user/api'
import type { GetUserListPageRequest } from '@/modules/user/contracts'
import { userQueryKeys } from './query-keys'

export const fetchUserListPage = async (
  queryClient: QueryClient,
  params: GetUserListPageRequest
) => {
  return queryClient.fetchQuery({
    queryKey: userQueryKeys.list(params),
    queryFn: () => getUserListPage(params),
  })
}

export const fetchUserDetail = async (queryClient: QueryClient, id: string) => {
  return queryClient.fetchQuery({
    queryKey: userQueryKeys.detail(id),
    queryFn: () => getUserById(id),
  })
}
