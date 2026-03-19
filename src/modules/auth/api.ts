import { withMeta } from '@/core/http'
import { httpClient } from '@/core/http/client'
import type { ChangePasswordRequest, LoginRequest, LoginResponse } from '@/modules/auth/contracts'

export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await httpClient.post<LoginResponse>(
    '/login',
    data,
    withMeta({ skipAuth: true })
  )
  return response.data
}

export const logout = async (): Promise<void> => {
  await httpClient.get<null>('/logout')
}

export const changePassword = async (data: ChangePasswordRequest): Promise<void> => {
  await httpClient.put<null>('/user/password', data)
}
