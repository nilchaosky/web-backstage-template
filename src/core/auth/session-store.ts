import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface SessionPayload {
  accessToken: string
  refreshToken?: string | null
  expiresAt?: number | null
}

interface SessionState {
  token: string | null
  accessToken: string | null
  refreshToken: string | null
  expiresAt: number | null
  isRefreshing: boolean
  setSession: (payload: SessionPayload) => void
  clearSession: () => void
  setRefreshing: (refreshing: boolean) => void
  setToken: (token: string, refreshToken: string) => void
  clearToken: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      isRefreshing: false,
      setSession: ({ accessToken, refreshToken = null, expiresAt = null }) => {
        set({
          token: accessToken,
          accessToken,
          refreshToken,
          expiresAt,
        })
      },
      clearSession: () => {
        set({
          token: null,
          accessToken: null,
          refreshToken: null,
          expiresAt: null,
          isRefreshing: false,
        })
      },
      setRefreshing: (isRefreshing) => set({ isRefreshing }),
      // Compatibility aliases for existing code.
      setToken: (token, refreshToken) => {
        set({
          token,
          accessToken: token,
          refreshToken,
        })
      },
      clearToken: () => {
        set({
          token: null,
          accessToken: null,
          refreshToken: null,
          expiresAt: null,
          isRefreshing: false,
        })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        expiresAt: state.expiresAt,
      }),
    }
  )
)
