const DEFAULT_API_BASE_URL = 'http://localhost:8080'
const DEFAULT_API_PREFIX = '/v1'
const DEFAULT_REFRESH_ENDPOINT = '/refresh'

const fromEnv = (key: string): string | undefined => {
  const value = import.meta.env[key]
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

const apiBaseUrl = fromEnv('VITE_API_BASE_URL') ?? DEFAULT_API_BASE_URL
const apiPrefix = fromEnv('VITE_API_PREFIX') ?? DEFAULT_API_PREFIX
const refreshEndpoint = fromEnv('VITE_REFRESH_ENDPOINT') ?? DEFAULT_REFRESH_ENDPOINT
const enableDevTools = (fromEnv('VITE_ENABLE_DEVTOOLS') ?? '0') === '1'

export const env = {
  apiBaseUrl,
  apiPrefix,
  refreshEndpoint,
  enableDevTools,
}

export const API_BASE_URL = `${env.apiBaseUrl}${env.apiPrefix}`
