export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  refresh_token: string
  id: string
}

export interface ChangePasswordRequest {
  old_password: string
  new_password: string
}
