import { describe, expect, it } from 'vitest'
import { buildAppRouter, buildMenuConfig } from './build-router'
import { routeManifest } from './manifest'
import type { AppMenuItem, RouteManifestItem } from './types'

interface ExpectedMenuItem {
  key: string
  label: string
  path: string
  permission?: string
  parentKey?: string
}

interface FlattenedMenuItem extends AppMenuItem {
  parentKey?: string
}

const joinPath = (base: string, next?: string) => {
  if (!next) {
    return base
  }
  if (next.startsWith('/')) {
    return next
  }
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base
  return `${normalizedBase}/${next}`.replace(/\/+/g, '/')
}

const collectExpectedMenuItems = (
  items: RouteManifestItem[],
  basePath = '',
  result: ExpectedMenuItem[] = []
) => {
  for (const item of items) {
    const currentPath = item.path ? joinPath(basePath, item.path) : basePath
    const menuMeta = item.meta?.menu
    if (menuMeta) {
      result.push({
        key: menuMeta.key,
        label: menuMeta.label,
        path: currentPath,
        permission: item.meta?.permission,
        parentKey: menuMeta.parentKey,
      })
    }
    if (item.children?.length) {
      collectExpectedMenuItems(item.children, currentPath, result)
    }
  }
  return result
}

const flattenMenu = (items: AppMenuItem[], parentKey?: string, acc: FlattenedMenuItem[] = []) => {
  for (const item of items) {
    acc.push({
      ...item,
      parentKey,
    })
    if (item.children?.length) {
      flattenMenu(item.children, item.key, acc)
    }
  }
  return acc
}

describe('buildMenuConfig', () => {
  it('builds router tree without duplicate route ids', () => {
    expect(() => buildAppRouter(routeManifest)).not.toThrow()
  })

  it('keeps manifest as single source of menu key/path/permission', () => {
    const expectedItems = collectExpectedMenuItems(routeManifest)
    const actualItems = flattenMenu(buildMenuConfig(routeManifest))

    expect(new Set(actualItems.map((item) => item.key)).size).toBe(actualItems.length)
    expect(actualItems.length).toBe(expectedItems.length)

    const actualMap = new Map(actualItems.map((item) => [item.key, item]))

    for (const expected of expectedItems) {
      const actual = actualMap.get(expected.key)
      expect(actual, `missing menu key: ${expected.key}`).toBeDefined()
      expect(actual?.label).toBe(expected.label)
      expect(actual?.path).toBe(expected.path)
      expect(actual?.permission).toBe(expected.permission)
      expect(actual?.parentKey).toBe(expected.parentKey)
    }
  })
})
