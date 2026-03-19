import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import type { BaseResponse } from '@/shared/types/api'
import { feedbackService } from '@/core/runtime/feedback'
import { useSessionStore } from '@/core/auth/session-store'
import { performLogout } from '@/core/auth/session-manager'
import { refreshAccessToken } from '@/core/auth/refresh-token'
import { createAppError } from '@/core/errors/app-error'
import { normalizeHttpError } from './error-normalizer'
import type { AppRequestConfig } from './types'

const unwrapResponseData = (response: AxiosResponse) => {
  const { data } = response
  if (typeof data === 'object' && data !== null && 'code' in data) {
    const payload = data as BaseResponse
    if (payload.code === 0 || payload.code === 200) {
      return payload.data
    }

    throw createAppError({
      kind: 'business',
      message: payload.message ?? '请求失败',
      bizCode: payload.code,
      userDisplayable: true,
    })
  }
  return data
}

const shouldRetryUnauthorized = (config: AppRequestConfig): boolean => {
  if (config.meta?.skipAuth) {
    return false
  }
  return !config.url?.includes('/login')
}

export const applyRequestInterceptors = (client: AxiosInstance) => {
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const reqConfig = config as InternalAxiosRequestConfig & AppRequestConfig
      if (!reqConfig.meta?.skipAuth && reqConfig.headers) {
        const { token } = useSessionStore.getState()
        if (token) {
          reqConfig.headers.Authorization = `Bearer ${token}`
        }
      }
      return reqConfig
    },
    (error) => Promise.reject(error)
  )
}

export const applyResponseInterceptors = (client: AxiosInstance) => {
  const handleResponseError = async (error: unknown) => {
    const normalized = normalizeHttpError(error)
    const response =
      typeof error === 'object' && error !== null && 'response' in error
        ? (error as { response?: { status?: number } }).response
        : undefined
    const config =
      typeof error === 'object' && error !== null && 'config' in error
        ? ((error as { config?: AppRequestConfig }).config ?? {})
        : {}
    const responseStatus = response?.status ?? 0

    if (responseStatus === 401 && shouldRetryUnauthorized(config)) {
      const retryFlag = (config as AppRequestConfig & { _retry?: boolean })._retry
      if (!retryFlag) {
        try {
          ;(config as AppRequestConfig & { _retry?: boolean })._retry = true
          const token = await refreshAccessToken()
          config.headers = config.headers ?? {}
          config.headers.Authorization = `Bearer ${token}`
          return client.request(config)
        } catch {
          performLogout()
        }
      } else {
        performLogout()
      }
    }

    if (!config.meta?.skipGlobalError && normalized.userDisplayable) {
      feedbackService.error(normalized.message)
    }

    return Promise.reject(normalized)
  }

  client.interceptors.response.use((response: AxiosResponse) => {
    const config = response.config as AppRequestConfig
    if (config.meta?.rawResponse) {
      return response
    }
    try {
      return { ...response, data: unwrapResponseData(response) }
    } catch (error) {
      return handleResponseError(error)
    }
  }, handleResponseError)
}
