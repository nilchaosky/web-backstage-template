import { beforeEach, describe, expect, it, vi } from 'vitest'
import { performLogout, registerLogoutHandler } from './session-manager'
import { useSessionStore } from './session-store'
import { useUserStore } from '@/core/auth/user-store'
import { queryClient } from '@/core/query/query-client'

describe('session-manager', () => {
  beforeEach(() => {
    queryClient.clear()
    useSessionStore.getState().clearSession()
    useUserStore.getState().clearUserInfo()
  })

  it('clears session and user info, then invokes logout handler', () => {
    const logoutHandler = vi.fn()
    registerLogoutHandler(logoutHandler)

    useSessionStore.getState().setSession({
      accessToken: 'token',
      refreshToken: 'refresh-token',
      expiresAt: 100,
    })
    useUserStore.getState().setId('user-1')
    useUserStore.getState().setUserInfo({
      id: 'user-1',
      username: 'tester',
      phone: '13800000000',
      role_id: 'role-1',
      role_code: 'ADMIN',
      permission: ['permission.user'],
      status: 1,
      created_at: '2026-03-19 00:00:00',
    })

    performLogout()

    expect(useSessionStore.getState().token).toBeNull()
    expect(useSessionStore.getState().refreshToken).toBeNull()
    expect(useUserStore.getState().id).toBeNull()
    expect(useUserStore.getState().userInfo).toBeNull()
    expect(logoutHandler).toHaveBeenCalledTimes(1)
  })

  it('supports silent logout without invoking handler', () => {
    const logoutHandler = vi.fn()
    registerLogoutHandler(logoutHandler)

    useSessionStore.getState().setSession({
      accessToken: 'token',
      refreshToken: 'refresh-token',
    })
    useUserStore.getState().setUserInfo({
      id: 'user-1',
      username: 'tester',
      phone: '13800000000',
      role_id: 'role-1',
      role_code: 'ADMIN',
      permission: ['permission.user'],
      status: 1,
      created_at: '2026-03-19 00:00:00',
    })

    performLogout({ invokeHandler: false })

    expect(useSessionStore.getState().token).toBeNull()
    expect(useUserStore.getState().userInfo).toBeNull()
    expect(logoutHandler).not.toHaveBeenCalled()
  })

  it('uses the latest registered logout handler', () => {
    const firstHandler = vi.fn()
    const secondHandler = vi.fn()

    registerLogoutHandler(firstHandler)
    registerLogoutHandler(secondHandler)

    performLogout()

    expect(firstHandler).not.toHaveBeenCalled()
    expect(secondHandler).toHaveBeenCalledTimes(1)
  })

  it('clears react query cache during logout', () => {
    queryClient.setQueryData(['user', 'list'], {
      records: [{ id: 'user-1' }],
    })

    performLogout({ invokeHandler: false })

    expect(queryClient.getQueryData(['user', 'list'])).toBeUndefined()
  })
})
