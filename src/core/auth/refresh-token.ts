import axios from 'axios'
import { env } from '@/core/config/env'
import { useSessionStore } from './session-store'
import { createAppError, type AppError } from '@/core/errors/app-error'

interface RefreshResponse {
  token: string
  refresh_token?: string
  expires_at?: number
}

let refreshTask: Promise<string> | null = null

const extractPayload = (data: unknown): RefreshResponse => {
  if (typeof data === 'object' && data !== null && 'code' in data) {
    const biz = data as { code: number; message?: string; data?: RefreshResponse }
    if (biz.code !== 0 && biz.code !== 200) {
      throw createAppError({
        kind: 'auth',
        message: biz.message ?? '刷新令牌失败',
        bizCode: biz.code,
      })
    }
    if (!biz.data?.token) {
      throw createAppError({
        kind: 'auth',
        message: '刷新令牌响应缺少 token',
      })
    }
    return biz.data
  }

  const payload = data as RefreshResponse
  if (!payload?.token) {
    throw createAppError({
      kind: 'auth',
      message: '刷新令牌响应缺少 token',
    })
  }
  return payload
}

export const refreshAccessToken = async (): Promise<string> => {
  if (refreshTask) {
    return refreshTask
  }

  refreshTask = (async () => {
    const { refreshToken } = useSessionStore.getState()
    if (!refreshToken) {
      throw createAppError({
        kind: 'auth',
        message: '缺少 refresh token',
      })
    }

    useSessionStore.getState().setRefreshing(true)
    try {
      const url = `${env.apiBaseUrl}${env.apiPrefix}${env.refreshEndpoint}`
      const response = await axios.post(url, { refresh_token: refreshToken })
      const payload = extractPayload(response.data)
      useSessionStore.getState().setSession({
        accessToken: payload.token,
        refreshToken: payload.refresh_token ?? refreshToken,
        expiresAt: payload.expires_at ?? null,
      })
      return payload.token
    } catch (error) {
      const appError: AppError =
        typeof error === 'object' && error !== null && 'kind' in error
          ? (error as AppError)
          : createAppError({
              kind: 'auth',
              message: '刷新令牌失败',
              cause: error,
            })
      throw appError
    } finally {
      useSessionStore.getState().setRefreshing(false)
      refreshTask = null
    }
  })()

  return refreshTask
}
