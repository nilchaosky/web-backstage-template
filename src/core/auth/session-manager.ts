import { useSessionStore } from './session-store'
import { useUserStore } from '@/core/auth/user-store'
import { queryClient } from '@/core/query/query-client'

let logoutHandler: (() => void) | null = null

export const registerLogoutHandler = (handler: () => void) => {
  logoutHandler = handler
}

export const performLogout = (options?: { invokeHandler?: boolean }) => {
  void queryClient.cancelQueries()
  queryClient.clear()
  useSessionStore.getState().clearSession()
  useUserStore.getState().clearUserInfo()
  if (options?.invokeHandler !== false) {
    logoutHandler?.()
  }
}
