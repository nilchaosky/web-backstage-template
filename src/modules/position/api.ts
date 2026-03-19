import { httpClient } from '@/core/http/client'
import type { PageResponse } from '@/shared/types/api'
import type {
  BatchDeletePositionRequest,
  CreatePositionRequest,
  GetPositionListPageRequest,
  Position,
  UpdatePositionRequest,
} from '@/modules/position/contracts'

export const getPositionById = async (id: string): Promise<Position> => {
  const response = await httpClient.get<Position>('/position', { params: { id } })
  return response.data
}

export const getPositionListPage = async (
  data: GetPositionListPageRequest
): Promise<PageResponse<Position>> => {
  const response = await httpClient.post<PageResponse<Position>>('/position/list/page', data)
  return response.data
}

export const createPosition = async (data: CreatePositionRequest): Promise<void> => {
  await httpClient.post<null>('/position', data)
}

export const updatePosition = async (data: UpdatePositionRequest): Promise<void> => {
  await httpClient.put<null>('/position', data)
}

export const deletePosition = async (id: string): Promise<void> => {
  await httpClient.delete<null>('/position', { params: { id } })
}

export const batchDeletePosition = async (data: BatchDeletePositionRequest): Promise<number> => {
  const response = await httpClient.delete<number>('/position/batch', { data })
  return response.data
}
