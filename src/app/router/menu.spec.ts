import { describe, expect, it } from 'vitest'
import type { AppMenuItem } from './types'
import {
  createRouteMap,
  filterMenuByPermission,
  findInitialOpenKeys,
  getSelectedMenuKey,
} from './menu'

const menuItems: AppMenuItem[] = [
  {
    key: 'dashboard',
    label: '仪表盘',
    path: '/dashboard',
  },
  {
    key: 'permission',
    label: '权限管理',
    path: '/permission',
    children: [
      {
        key: 'permission.user',
        label: '用户管理',
        path: '/permission/user',
        permission: 'permission.user',
      },
      {
        key: 'permission.role',
        label: '角色管理',
        path: '/permission/role',
        permission: 'permission.role',
      },
    ],
  },
]

describe('router menu utils', () => {
  it('filters leaf menu items by permission and keeps parent groups with visible children', () => {
    expect(
      filterMenuByPermission(menuItems, (permission) => permission === 'permission.user')
    ).toEqual([
      {
        key: 'dashboard',
        label: '仪表盘',
        path: '/dashboard',
      },
      {
        key: 'permission',
        label: '权限管理',
        path: '/permission',
        children: [
          {
            key: 'permission.user',
            label: '用户管理',
            path: '/permission/user',
            permission: 'permission.user',
          },
        ],
      },
    ])
  })

  it('creates a route map and resolves selected key from pathname', () => {
    const routeMap = createRouteMap(menuItems)

    expect(routeMap).toEqual({
      dashboard: '/dashboard',
      permission: '/permission',
      'permission.user': '/permission/user',
      'permission.role': '/permission/role',
    })
    expect(getSelectedMenuKey(routeMap, '/permission/user')).toBe('permission.user')
    expect(getSelectedMenuKey(routeMap, '/permission/user/detail/1')).toBe('permission.user')
    expect(getSelectedMenuKey(routeMap, '/dashboard')).toBe('dashboard')
  })

  it('finds initial open group from current pathname', () => {
    expect(findInitialOpenKeys(menuItems, '/permission/role')).toEqual(['permission'])
    expect(findInitialOpenKeys(menuItems, '/dashboard')).toEqual([])
  })
})
