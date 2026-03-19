export interface User {
  id: string
  phone: string
  username: string
  role_id: string
  role_code: string
  permission: string[]
  status: number
  created_at: string
}

export interface GetUserListPageRequest {
  current: number
  size: number
  input?: {
    username?: string
    status?: number
  }
}

export interface CreateUserRequest {
  phone?: string
  username: string
  password: string
  role_id: string
}

export interface UpdateUserRequest {
  id: string
  phone?: string
  username: string
  role_id: string
}

export interface BatchDeleteUserRequest {
  ids: string[]
}
