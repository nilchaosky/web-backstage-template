import { beforeEach, describe, expect, it } from 'vitest'
import { clearPermissionCache } from './permission-service'
import { matchesPermissionRequirement } from './requirements'

describe('matchesPermissionRequirement', () => {
  beforeEach(() => {
    clearPermissionCache()
  })

  it('passes when no explicit requirement is provided', () => {
    expect(matchesPermissionRequirement([], {})).toBe(true)
  })

  it('supports a single permission requirement', () => {
    expect(
      matchesPermissionRequirement(['permission.user'], {
        permission: 'permission.user',
      })
    ).toBe(true)

    expect(
      matchesPermissionRequirement(['permission.user'], {
        permission: 'permission.role',
      })
    ).toBe(false)
  })

  it('supports combined single, anyOf, and allOf requirements', () => {
    const permissions = ['permission.user', 'permission.role', 'organization.department']

    expect(
      matchesPermissionRequirement(permissions, {
        permission: 'permission.user',
        anyOf: ['permission.role', 'permission.audit'],
        allOf: ['permission.user', 'organization.department'],
      })
    ).toBe(true)

    expect(
      matchesPermissionRequirement(permissions, {
        permission: 'permission.user',
        anyOf: ['permission.audit', 'permission.export'],
      })
    ).toBe(false)

    expect(
      matchesPermissionRequirement(permissions, {
        permission: 'permission.user',
        allOf: ['permission.user', 'permission.export'],
      })
    ).toBe(false)
  })
})
