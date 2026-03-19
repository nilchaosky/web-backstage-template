import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemeConfig } from 'antd'
import { theme } from 'antd'
import type { ThemeMode } from '@/core/theme/semantic-theme'

interface ThemeState {
  mode: ThemeMode
  primaryColor: string
  compact: boolean
  toggleTheme: () => void
  setTheme: (mode: ThemeMode) => void
  setPrimaryColor: (primaryColor: string) => void
  setCompact: (compact: boolean) => void
  getThemeConfig: () => ThemeConfig
}

export const DEFAULT_PRIMARY_COLOR = '#1677ff'

export const buildThemeConfig = ({
  mode,
  primaryColor,
  compact,
}: {
  mode: ThemeMode
  primaryColor: string
  compact: boolean
}): ThemeConfig => {
  const algorithms = [mode === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm]

  if (compact) {
    algorithms.push(theme.compactAlgorithm)
  }

  return {
    token: {
      colorPrimary: primaryColor,
    },
    algorithm: algorithms,
  }
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'light',
      primaryColor: DEFAULT_PRIMARY_COLOR,
      compact: false,
      toggleTheme: () => {
        set((state) => ({
          mode: state.mode === 'light' ? 'dark' : 'light',
        }))
      },
      setTheme: (mode) => {
        set({ mode })
      },
      setPrimaryColor: (primaryColor) => {
        set({ primaryColor })
      },
      setCompact: (compact) => {
        set({ compact })
      },
      getThemeConfig: () => {
        const { mode, primaryColor, compact } = get()
        return buildThemeConfig({ mode, primaryColor, compact })
      },
    }),
    {
      name: 'theme-storage',
      partialize: (state) => ({
        mode: state.mode,
        primaryColor: state.primaryColor,
        compact: state.compact,
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState as Partial<ThemeState>) ?? {}

        return {
          ...currentState,
          mode: persisted.mode ?? 'light',
          primaryColor: persisted.primaryColor ?? DEFAULT_PRIMARY_COLOR,
          compact: persisted.compact ?? false,
        }
      },
    }
  )
)
