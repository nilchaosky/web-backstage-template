export interface Department {
  id: string
  name: string
  code: string
  manager?: string
  status?: number
  created_at?: string
}

export interface GetDepartmentListPageRequest {
  current: number
  size: number
  input?: {
    name?: string
    code?: string
    status?: number
  }
}

export interface CreateDepartmentRequest {
  name: string
  code: string
  manager?: string
}

export interface UpdateDepartmentRequest {
  id: string
  name: string
  code: string
  manager?: string
}

export interface BatchDeleteDepartmentRequest {
  ids: string[]
}
