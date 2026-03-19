import { beforeEach, describe, expect, it, vi } from 'vitest'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const { mockState } = vi.hoisted(() => ({
  mockState: {
    userInfo: null as { permission?: string[] } | null,
  },
}))

vi.mock('@/core/auth/user-store', () => ({
  useUserStore: (selector: (state: { userInfo: { permission?: string[] } | null }) => unknown) =>
    selector(mockState),
}))

import PermissionGate from './PermissionGate'

const renderGate = (element: React.ReactElement) => {
  return renderToStaticMarkup(element)
}

describe('PermissionGate', () => {
  beforeEach(() => {
    mockState.userInfo = null
  })

  it('renders children when a single permission requirement passes', () => {
    mockState.userInfo = {
      permission: ['permission.user'],
    }

    const html = renderGate(
      React.createElement(
        PermissionGate,
        { permission: 'permission.user' },
        React.createElement('span', null, 'allowed')
      )
    )

    expect(html).toContain('allowed')
  })

  it('renders fallback when any permission requirement fails', () => {
    mockState.userInfo = {
      permission: ['permission.user'],
    }

    const html = renderGate(
      React.createElement(
        PermissionGate,
        {
          permission: 'permission.user',
          allOf: ['permission.user', 'permission.role'],
          fallback: React.createElement('span', null, 'denied'),
        },
        React.createElement('span', null, 'allowed')
      )
    )

    expect(html).toContain('denied')
    expect(html).not.toContain('allowed')
  })

  it('supports anyOf requirements', () => {
    mockState.userInfo = {
      permission: ['organization.department'],
    }

    const html = renderGate(
      React.createElement(
        PermissionGate,
        {
          anyOf: ['organization.department', 'permission.audit'],
        },
        React.createElement('span', null, 'allowed')
      )
    )

    expect(html).toContain('allowed')
  })
})
