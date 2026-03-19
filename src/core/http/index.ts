import type { AxiosRequestConfig } from 'axios'
import type { RequestMeta } from './types'

export type { RequestMeta, AppRequestConfig } from './types'

declare module 'axios' {
  interface AxiosRequestConfig {
    meta?: RequestMeta
  }
}

export const withMeta = (
  meta: RequestMeta,
  config: AxiosRequestConfig = {}
): AxiosRequestConfig => {
  return { ...config, meta }
}
