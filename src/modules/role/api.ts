import { httpClient } from '@/core/http/client'
import type { PageResponse } from '@/shared/types/api'
import type {
  BatchDeleteRoleRequest,
  CreateRoleRequest,
  GetRoleListPageRequest,
  GetRoleSelectPageRequest,
  Role,
} from '@/modules/role/contracts'

export const getRoleById = async (id: string): Promise<Role> => {
  const response = await httpClient.get<Role>('/role', { params: { id } })
  return response.data
}

export const getRoleListPage = async (
  data: GetRoleListPageRequest
): Promise<PageResponse<Role>> => {
  const response = await httpClient.post<PageResponse<Role>>('/role/list/page', data)
  return response.data
}

export const getRoleSelectPage = async (
  data: GetRoleSelectPageRequest
): Promise<PageResponse<Role>> => {
  const response = await httpClient.post<PageResponse<Role>>('/role/select/page', data)
  return response.data
}

export const createRole = async (data: CreateRoleRequest): Promise<void> => {
  await httpClient.post<null>('/role', data)
}

export const deleteRole = async (id: string): Promise<void> => {
  await httpClient.delete<null>('/role', { params: { id } })
}

export const batchDeleteRole = async (data: BatchDeleteRoleRequest): Promise<number> => {
  const response = await httpClient.delete<number>('/role/batch', { data })
  return response.data
}
