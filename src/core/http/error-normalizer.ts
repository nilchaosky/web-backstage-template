import axios from 'axios'
import type { AxiosError } from 'axios'
import { createAppError, type AppError } from '@/core/errors/app-error'
import type { BaseResponse } from '@/shared/types/api'

export const normalizeHttpError = (error: unknown): AppError => {
  if (
    typeof error === 'object' &&
    error !== null &&
    'kind' in error &&
    'message' in error &&
    'userDisplayable' in error
  ) {
    return error as AppError
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError

    if (axiosError.response) {
      const { status, data } = axiosError.response
      const responseData = data as BaseResponse | string
      const message =
        typeof responseData === 'string'
          ? responseData
          : (responseData?.message ?? `请求失败: ${status}`)

      if (status === 401) {
        return createAppError({
          kind: 'auth',
          httpStatus: status,
          message,
          userDisplayable: true,
          cause: error,
        })
      }

      return createAppError({
        kind: 'http',
        httpStatus: status,
        message,
        userDisplayable: true,
        cause: error,
      })
    }

    if (axiosError.request) {
      return createAppError({
        kind: 'network',
        message: '网络错误，请检查网络连接。',
        userDisplayable: true,
        cause: error,
      })
    }

    return createAppError({
      kind: 'unknown',
      message: axiosError.message,
      userDisplayable: true,
      cause: error,
    })
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    return createAppError({
      kind: 'unknown',
      message: String((error as { message: unknown }).message),
      userDisplayable: true,
      cause: error,
    })
  }

  return createAppError({
    kind: 'unknown',
    message: '未知错误',
    userDisplayable: true,
    cause: error,
  })
}
