import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({
  redirect: vi.fn((options: unknown) => ({
    __redirect: true,
    ...(options as Record<string, unknown>),
  })),
}))

vi.mock('@/modules/user/api', () => ({
  getCurrentUser: vi.fn(),
}))

import { buildMenuConfig } from '@/app/router/build-router'
import { routeManifest } from '@/app/router/manifest'
import { createRouteMap, filterMenuByPermission, getSelectedMenuKey } from '@/app/router/menu'
import { createPermissionBeforeLoad } from '@/app/router/tanstack/guards'
import { useSessionStore } from '@/core/auth/session-store'
import { clearPermissionCache } from '@/core/permission'
import { useUserStore } from '@/core/auth/user-store'

type BeforeLoadContext = Parameters<ReturnType<typeof createPermissionBeforeLoad>>[0]

const flattenMenuKeys = (
  items: ReturnType<typeof buildMenuConfig>,
  acc: string[] = []
): string[] => {
  for (const item of items) {
    acc.push(item.key)
    if (item.children?.length) {
      flattenMenuKeys(item.children, acc)
    }
  }

  return acc
}

const createContext = (pathname: string): BeforeLoadContext =>
  ({
    context: {
      queryClient: {} as never,
      sessionStore: useSessionStore,
      userStore: useUserStore,
    },
    location: {
      pathname,
      searchStr: '',
      hash: '',
    },
  }) as BeforeLoadContext

describe('template smoke', () => {
  beforeEach(() => {
    useSessionStore.getState().clearSession()
    useUserStore.getState().clearUserInfo()
    clearPermissionCache()
  })

  it('shows organization position menu and allows route access for an authorized user', async () => {
    useSessionStore.getState().setSession({
      accessToken: 'token',
      refreshToken: 'refresh-token',
    })
    useUserStore.getState().setUserInfo({
      id: 'user-1',
      username: 'org-admin',
      phone: '13800000000',
      role_id: 'role-1',
      role_code: 'ORG_ADMIN',
      permission: ['organization.department', 'organization.position'],
      status: 1,
      created_at: '2026-03-19 00:00:00',
    })

    const filteredMenu = filterMenuByPermission(
      buildMenuConfig(routeManifest),
      useUserStore.getState().hasPermission
    )
    const routeMap = createRouteMap(filteredMenu)

    expect(flattenMenuKeys(filteredMenu)).toContain('organization.position')
    expect(flattenMenuKeys(filteredMenu)).not.toContain('permission.user')
    expect(getSelectedMenuKey(routeMap, '/organization/position')).toBe('organization.position')

    await expect(
      createPermissionBeforeLoad('organization.position')(createContext('/organization/position'))
    ).resolves.toBeUndefined()
  })

  it('hides unauthorized menu entries and redirects to 403 for forbidden routes', async () => {
    useSessionStore.getState().setSession({
      accessToken: 'token',
      refreshToken: 'refresh-token',
    })
    useUserStore.getState().setUserInfo({
      id: 'user-2',
      username: 'auditor',
      phone: '13800000001',
      role_id: 'role-2',
      role_code: 'AUDITOR',
      permission: ['organization.department'],
      status: 1,
      created_at: '2026-03-19 00:00:00',
    })

    const filteredMenu = filterMenuByPermission(
      buildMenuConfig(routeManifest),
      useUserStore.getState().hasPermission
    )

    expect(flattenMenuKeys(filteredMenu)).toContain('organization.department')
    expect(flattenMenuKeys(filteredMenu)).not.toContain('organization.position')

    await expect(
      createPermissionBeforeLoad('organization.position')(createContext('/organization/position'))
    ).rejects.toMatchObject({
      __redirect: true,
      to: '/403',
    })
  })

  it('redirects unauthenticated access to login with the original path preserved', async () => {
    await expect(
      createPermissionBeforeLoad('organization.position')(createContext('/organization/position'))
    ).rejects.toMatchObject({
      __redirect: true,
      to: '/login',
      search: {
        redirect: '/organization/position',
      },
    })
  })
})
