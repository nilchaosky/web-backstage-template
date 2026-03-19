import type { QueryClient } from '@tanstack/react-query'
import { getDepartmentById, getDepartmentListPage } from '@/modules/department/api'
import type { GetDepartmentListPageRequest } from '@/modules/department/contracts'
import { departmentQueryKeys } from './query-keys'

export const fetchDepartmentListPage = async (
  queryClient: QueryClient,
  params: GetDepartmentListPageRequest
) => {
  return queryClient.fetchQuery({
    queryKey: departmentQueryKeys.list(params),
    queryFn: () => getDepartmentListPage(params),
  })
}

export const fetchDepartmentDetail = async (queryClient: QueryClient, id: string) => {
  return queryClient.fetchQuery({
    queryKey: departmentQueryKeys.detail(id),
    queryFn: () => getDepartmentById(id),
  })
}
