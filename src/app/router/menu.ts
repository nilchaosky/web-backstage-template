import type { AppMenuItem } from './types'

export const filterMenuByPermission = (
  items: AppMenuItem[],
  checker: (permission: string) => boolean
): AppMenuItem[] => {
  const result: AppMenuItem[] = []

  for (const item of items) {
    if (item.children && item.children.length > 0) {
      const children = filterMenuByPermission(item.children, checker)
      if (children.length > 0) {
        result.push({ ...item, children })
      }
      continue
    }

    if (!item.permission || checker(item.permission)) {
      result.push({ ...item })
    }
  }

  return result
}

export const createRouteMap = (items: AppMenuItem[]): Record<string, string> => {
  const map: Record<string, string> = {}

  const walk = (nodes: AppMenuItem[]) => {
    for (const node of nodes) {
      map[node.key] = node.path
      if (node.children?.length) {
        walk(node.children)
      }
    }
  }

  walk(items)
  return map
}

export const findInitialOpenKeys = (items: AppMenuItem[], pathname: string) => {
  for (const item of items) {
    if (item.children?.some((child) => pathname.startsWith(child.path))) {
      return [item.key]
    }
  }

  return []
}

export const getSelectedMenuKey = (routeMap: Record<string, string>, pathname: string) => {
  let selected = 'dashboard'

  for (const [key, route] of Object.entries(routeMap)) {
    if (route === pathname) {
      return key
    }

    if (pathname.startsWith(route) && route !== '/') {
      selected = key
    }
  }

  return selected
}
