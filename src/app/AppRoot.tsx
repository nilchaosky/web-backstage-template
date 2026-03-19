import { Suspense, useEffect, useMemo } from 'react'
import { RouterProvider } from '@tanstack/react-router'
import { ConfigProvider, Spin, App as AntdApp, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import ErrorBoundary from '@/app/ErrorBoundary'
import { QueryProvider } from '@/app/providers/query-provider'
import { queryClient } from '@/app/providers/query-client'
import { router } from '@/app/router'
import { buildRedirectTarget } from '@/core/auth/redirect-target'
import { useSessionStore } from '@/core/auth/session-store'
import { registerLogoutHandler } from '@/core/auth/session-manager'
import { useUserStore } from '@/core/auth/user-store'
import { feedbackService } from '@/core/runtime/feedback'
import { applySemanticThemeVars, buildSemanticThemeVars } from '@/core/theme/semantic-theme'
import { buildThemeConfig, useThemeStore } from '@/core/theme/theme-store'

const { useToken } = theme

function ThemeVariableUpdater() {
  const { token } = useToken()
  const mode = useThemeStore((state) => state.mode)
  const compact = useThemeStore((state) => state.compact)

  useEffect(() => {
    const root = document.documentElement
    root.dataset['theme'] = mode
    root.dataset['density'] = compact ? 'compact' : 'default'
    applySemanticThemeVars(buildSemanticThemeVars(token, { mode, compact }))
  }, [compact, mode, token])

  return null
}

function AppContent() {
  const mode = useThemeStore((state) => state.mode)
  const primaryColor = useThemeStore((state) => state.primaryColor)
  const compact = useThemeStore((state) => state.compact)

  const themeConfig = useMemo(
    () => buildThemeConfig({ mode, primaryColor, compact }),
    [compact, mode, primaryColor]
  )

  return (
    <ConfigProvider locale={zhCN} theme={themeConfig}>
      <AntdApp>
        <RuntimeBootstrap />
        <ThemeVariableUpdater />
        <QueryProvider>
          <Suspense
            fallback={
              <div
                style={{
                  minHeight: '100vh',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Spin size="large" />
              </div>
            }
          >
            <RouterProvider
              router={router}
              context={{
                queryClient,
                sessionStore: useSessionStore,
                userStore: useUserStore,
              }}
            />
          </Suspense>
        </QueryProvider>
      </AntdApp>
    </ConfigProvider>
  )
}

function RuntimeBootstrap() {
  const app = AntdApp.useApp()

  useEffect(() => {
    feedbackService.init({
      message: app.message,
      modal: app.modal,
      notification: app.notification,
    })

    registerLogoutHandler(() => {
      const { pathname, searchStr, hash } = router.state.location
      if (pathname === '/login') {
        return
      }

      const redirect = buildRedirectTarget({ pathname, searchStr, hash })

      void router.navigate({
        to: '/login',
        search: {
          redirect,
        },
      })
    })
  }, [app.message, app.modal, app.notification])

  return null
}

function AppRoot() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  )
}

export default AppRoot
