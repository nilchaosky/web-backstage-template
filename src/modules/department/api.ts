import { httpClient } from '@/core/http/client'
import type { PageResponse } from '@/shared/types/api'
import type {
  BatchDeleteDepartmentRequest,
  CreateDepartmentRequest,
  Department,
  GetDepartmentListPageRequest,
  UpdateDepartmentRequest,
} from '@/modules/department/contracts'

export const getDepartmentById = async (id: string): Promise<Department> => {
  const response = await httpClient.get<Department>('/department', { params: { id } })
  return response.data
}

export const getDepartmentListPage = async (
  data: GetDepartmentListPageRequest
): Promise<PageResponse<Department>> => {
  const response = await httpClient.post<PageResponse<Department>>('/department/list/page', data)
  return response.data
}

export const createDepartment = async (data: CreateDepartmentRequest): Promise<void> => {
  await httpClient.post<null>('/department', data)
}

export const updateDepartment = async (data: UpdateDepartmentRequest): Promise<void> => {
  await httpClient.put<null>('/department', data)
}

export const deleteDepartment = async (id: string): Promise<void> => {
  await httpClient.delete<null>('/department', { params: { id } })
}

export const batchDeleteDepartment = async (
  data: BatchDeleteDepartmentRequest
): Promise<number> => {
  const response = await httpClient.delete<number>('/department/batch', { data })
  return response.data
}
