import axios from 'axios'
import type { AxiosInstance } from 'axios'
import { API_BASE_URL } from '@/core/config/env'
import { applyRequestInterceptors, applyResponseInterceptors } from './interceptors'

const createHttpClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  applyRequestInterceptors(client)
  applyResponseInterceptors(client)
  return client
}

export const httpClient = createHttpClient()
