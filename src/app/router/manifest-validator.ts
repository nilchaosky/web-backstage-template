import type { RouteManifestItem } from './types'

export interface ManifestValidationIssue {
  path: string
  message: string
}

const joinManifestPath = (basePath: string, item: RouteManifestItem) => {
  if (item.index) {
    return basePath || '/'
  }

  if (!item.path) {
    return basePath || '/'
  }

  if (item.path.startsWith('/')) {
    return item.path
  }

  const normalizedBase = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath
  return `${normalizedBase}/${item.path}`.replace(/\/+/g, '/')
}

export const validateRouteManifest = (items: RouteManifestItem[]) => {
  const issues: ManifestValidationIssue[] = []
  const menuKeyPathMap = new Map<string, string>()

  const walk = (nodes: RouteManifestItem[], basePath = '') => {
    for (const item of nodes) {
      const currentPath = joinManifestPath(basePath, item)
      const menuMeta = item.meta?.menu

      if (item.meta?.permission && !item.meta?.auth) {
        issues.push({
          path: currentPath,
          message: 'Routes with permission must also enable auth.',
        })
      }

      if (menuMeta) {
        const duplicateKeyPath = menuKeyPathMap.get(menuMeta.key)
        if (duplicateKeyPath) {
          issues.push({
            path: currentPath,
            message: `Duplicate menu key "${menuMeta.key}" already used at ${duplicateKeyPath}.`,
          })
        } else {
          menuKeyPathMap.set(menuMeta.key, currentPath)
        }

        if (menuMeta.parentKey && !menuKeyPathMap.has(menuMeta.parentKey)) {
          issues.push({
            path: currentPath,
            message: `Missing parent menu key "${menuMeta.parentKey}".`,
          })
        }
      }

      if (item.redirectTo && item.component) {
        issues.push({
          path: currentPath,
          message: 'Redirect routes should not define a component.',
        })
      }

      if (item.children?.length) {
        walk(item.children, currentPath)
      }
    }
  }

  walk(items)
  return issues
}
