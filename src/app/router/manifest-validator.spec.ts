import { describe, expect, it } from 'vitest'
import { routeManifest } from './manifest'
import type { RouteManifestItem } from './types'
import { validateRouteManifest } from './manifest-validator'

describe('validateRouteManifest', () => {
  it('accepts the current template manifest', () => {
    expect(validateRouteManifest(routeManifest)).toEqual([])
  })

  it('reports duplicate menu keys, missing parents, and permission routes without auth', () => {
    const invalidManifest: RouteManifestItem[] = [
      {
        path: '/',
        meta: {
          title: 'root',
          auth: true,
          menu: {
            key: 'root',
            label: 'root',
          },
        },
        children: [
          {
            path: 'users',
            meta: {
              title: 'users',
              auth: false,
              permission: 'permission.user',
              menu: {
                key: 'duplicate',
                label: 'users',
                parentKey: 'missing-parent',
              },
            },
          },
          {
            path: 'roles',
            meta: {
              title: 'roles',
              auth: true,
              menu: {
                key: 'duplicate',
                label: 'roles',
              },
            },
          },
        ],
      },
    ]

    expect(validateRouteManifest(invalidManifest)).toEqual([
      {
        path: '/users',
        message: 'Routes with permission must also enable auth.',
      },
      {
        path: '/users',
        message: 'Missing parent menu key "missing-parent".',
      },
      {
        path: '/roles',
        message: 'Duplicate menu key "duplicate" already used at /users.',
      },
    ])
  })
})
