import { beforeEach, describe, expect, it } from 'vitest'
import {
  clearPermissionCache,
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
} from './permission-service'

describe('permission-service', () => {
  beforeEach(() => {
    clearPermissionCache()
  })

  it('checks exact permission', () => {
    expect(hasPermission(['permission.user'], 'permission.user')).toBe(true)
    expect(hasPermission(['permission.user'], 'permission.role')).toBe(false)
  })

  it('checks any permission', () => {
    expect(hasAnyPermission(['permission.user'], ['permission.role', 'permission.user'])).toBe(true)
    expect(hasAnyPermission(['permission.user'], ['permission.role'])).toBe(false)
  })

  it('checks all permissions', () => {
    expect(
      hasAllPermissions(
        ['permission.user', 'permission.role'],
        ['permission.user', 'permission.role']
      )
    ).toBe(true)
    expect(hasAllPermissions(['permission.user'], ['permission.user', 'permission.role'])).toBe(
      false
    )
  })
})
