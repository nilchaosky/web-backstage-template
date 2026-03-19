import type { QueryClient } from '@tanstack/react-query'
import type { useSessionStore } from '@/core/auth/session-store'
import type { useUserStore } from '@/core/auth/user-store'

type SessionStore = typeof useSessionStore
type UserStore = typeof useUserStore

export interface AppRouterContext {
  queryClient: QueryClient
  sessionStore: SessionStore
  userStore: UserStore
}
