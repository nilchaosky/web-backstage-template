export interface Role {
  id: string
  title: string
  code: string
  status?: number
  created_at?: string
}

export interface GetRoleListPageRequest {
  current: number
  size: number
  input?: {
    title?: string
    code?: string
    status?: number
  }
}

export interface CreateRoleRequest {
  title: string
  code: string
}

export interface BatchDeleteRoleRequest {
  ids: string[]
}

export interface GetRoleSelectPageRequest {
  current: number
  size: number
  keyword?: string
}
