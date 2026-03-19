export interface BaseResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export interface PageResponse<T = unknown> {
  current: number
  size: number
  total: number
  records: T[]
  hasMore: boolean
}
