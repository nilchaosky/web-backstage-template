export interface Position {
  id: string
  name: string
  code: string
  department_name?: string
  status?: number
  created_at?: string
}

export interface GetPositionListPageRequest {
  current: number
  size: number
  input?: {
    name?: string
    code?: string
    department_name?: string
    status?: number
  }
}

export interface CreatePositionRequest {
  name: string
  code: string
  department_name?: string
}

export interface UpdatePositionRequest {
  id: string
  name: string
  code: string
  department_name?: string
}

export interface BatchDeletePositionRequest {
  ids: string[]
}
