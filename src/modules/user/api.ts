import { httpClient } from '@/core/http/client'
import type { PageResponse } from '@/shared/types/api'
import type {
  BatchDeleteUserRequest,
  CreateUserRequest,
  GetUserListPageRequest,
  UpdateUserRequest,
  User,
} from '@/modules/user/contracts'

export const getCurrentUser = async (): Promise<User> => {
  const response = await httpClient.get<User>('/user/current')
  return response.data
}

export const getUserById = async (id: string): Promise<User> => {
  const response = await httpClient.get<User>('/user', { params: { id } })
  return response.data
}

export const getUserListPage = async (
  data: GetUserListPageRequest
): Promise<PageResponse<User>> => {
  const response = await httpClient.post<PageResponse<User>>('/user/list/page', data)
  return response.data
}

export const createUser = async (data: CreateUserRequest): Promise<void> => {
  await httpClient.post<null>('/user', data)
}

export const updateUser = async (data: UpdateUserRequest): Promise<void> => {
  await httpClient.put<null>('/user', data)
}

export const deleteUser = async (id: string): Promise<void> => {
  await httpClient.delete<null>('/user', { params: { id } })
}

export const batchDeleteUser = async (data: BatchDeleteUserRequest): Promise<number> => {
  const response = await httpClient.delete<number>('/user/batch', { data })
  return response.data
}
