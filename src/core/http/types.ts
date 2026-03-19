import type { AxiosRequestConfig } from 'axios'

export interface RequestMeta {
  rawResponse?: boolean
  skipGlobalError?: boolean
  skipAuth?: boolean
  workspaceHeader?: 'none' | 'current'
  retry?: {
    count: number
    delayMs: number
  }
}

export interface AppRequestConfig extends AxiosRequestConfig {
  meta?: RequestMeta
}
