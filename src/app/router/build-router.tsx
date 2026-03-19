import {
  Outlet,
  createRoute,
  createRootRouteWithContext,
  createRouter,
  redirect,
} from '@tanstack/react-router'
import type { AnyRoute, AnyRouter } from '@tanstack/react-router'
import type { AppRouterContext } from './tanstack/context'
import { createAuthBeforeLoad, createPermissionBeforeLoad } from './tanstack/guards'
import type { AppMenuItem, MenuMeta, RouteManifestItem } from './types'

const joinPath = (base: string, next?: string): string => {
  if (!next) {
    return base
  }
  if (next.startsWith('/')) {
    return next
  }
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base
  return `${normalizedBase}/${next}`.replace(/\/+/g, '/')
}

const resolveRoutePath = (item: RouteManifestItem): string => {
  if (item.index) {
    return '/'
  }

  if (!item.path) {
    return '/'
  }

  if (item.path === '/') {
    return '/'
  }

  if (item.path === '*') {
    return '$'
  }

  return item.path.startsWith('/') ? item.path.slice(1) : item.path
}

const createRouteBeforeLoad = (item: RouteManifestItem) => {
  if (item.redirectTo) {
    return () => {
      throw redirect({ to: item.redirectTo as '/' | '/dashboard' | '/403' | '/login' })
    }
  }

  if (item.meta?.permission) {
    return createPermissionBeforeLoad(item.meta.permission)
  }

  if (item.meta?.auth) {
    return createAuthBeforeLoad()
  }

  return undefined
}

const createRouteComponent = (item: RouteManifestItem, hasChildren: boolean) => {
  if (item.redirectTo) {
    return () => null
  }

  if (item.component) {
    const Comp = item.component
    return () => <Comp />
  }

  if (hasChildren) {
    return () => <Outlet />
  }

  return undefined
}

const findNotFoundComponent = (items: RouteManifestItem[]): (() => JSX.Element) | undefined => {
  for (const item of items) {
    if (item.path === '*' && item.component) {
      const Comp = item.component
      return () => <Comp />
    }
    if (item.children?.length) {
      const child = findNotFoundComponent(item.children)
      if (child) {
        return child
      }
    }
  }
  return undefined
}

const shouldUsePathlessLayoutRoute = (item: RouteManifestItem, parentRoute: AnyRoute) => {
  return (
    parentRoute.isRoot === true &&
    item.path === '/' &&
    !item.index &&
    (item.children?.length ?? 0) > 0
  )
}

const createChildRoutes = (items: RouteManifestItem[], parentRoute: AnyRoute): AnyRoute[] => {
  const routes: AnyRoute[] = []

  for (const [index, item] of items.entries()) {
    if (item.path === '*') {
      continue
    }

    const routeBaseOptions = {
      getParentRoute: () => parentRoute,
      beforeLoad: createRouteBeforeLoad(item),
      component: createRouteComponent(item, (item.children?.length ?? 0) > 0),
      staticData: {
        title: item.meta?.title,
        breadcrumb: item.meta?.breadcrumb,
      },
    }

    const route = shouldUsePathlessLayoutRoute(item, parentRoute)
      ? createRoute({
          ...routeBaseOptions,
          id: `layout-root-${index}`,
        })
      : createRoute({
          ...routeBaseOptions,
          path: resolveRoutePath(item),
        })

    if (item.children?.length) {
      route.addChildren(createChildRoutes(item.children, route))
    }

    routes.push(route)
  }

  return routes
}

export const buildAppRouter = (manifest: RouteManifestItem[]): AnyRouter => {
  const rootRoute = createRootRouteWithContext<AppRouterContext>()({
    component: () => <Outlet />,
    notFoundComponent: findNotFoundComponent(manifest),
  })

  const children = createChildRoutes(manifest, rootRoute)
  const routeTree = rootRoute.addChildren(children)

  return createRouter({
    routeTree,
    context: undefined as unknown as AppRouterContext,
    defaultPreload: 'intent',
    scrollRestoration: true,
  }) as unknown as AnyRouter
}

const buildMenuTree = (
  manifest: RouteManifestItem[],
  parentPath = ''
): { tree: AppMenuItem[]; map: Map<string, AppMenuItem> } => {
  const menuMap = new Map<string, AppMenuItem>()

  const walk = (items: RouteManifestItem[], basePath: string) => {
    for (const item of items) {
      const currentPath = item.path ? joinPath(basePath, item.path) : basePath
      const menuMeta: MenuMeta | undefined = item.meta?.menu
      if (menuMeta) {
        const menuItem: AppMenuItem = {
          key: menuMeta.key,
          label: menuMeta.label,
          icon: menuMeta.icon,
          path: currentPath,
          permission: item.meta?.permission,
          children: [],
        }
        menuMap.set(menuMeta.key, menuItem)
      }
      if (item.children?.length) {
        walk(item.children, currentPath)
      }
    }
  }

  walk(manifest, parentPath)

  const rootItems: AppMenuItem[] = []
  for (const [, item] of menuMap.entries()) {
    const original = findByKey(manifest, item.key)
    const parentKey = original?.meta?.menu?.parentKey
    if (parentKey && menuMap.has(parentKey)) {
      menuMap.get(parentKey)?.children?.push(item)
    } else {
      rootItems.push(item)
    }
  }

  const sortItems = (items: AppMenuItem[]) => {
    items.sort((a, b) => {
      const orderA = findByKey(manifest, a.key)?.meta?.menu?.order ?? 0
      const orderB = findByKey(manifest, b.key)?.meta?.menu?.order ?? 0
      return orderA - orderB
    })
    for (const item of items) {
      if (item.children && item.children.length > 0) {
        sortItems(item.children)
      } else {
        delete item.children
      }
    }
  }
  sortItems(rootItems)

  return { tree: rootItems, map: menuMap }
}

const findByKey = (items: RouteManifestItem[], key: string): RouteManifestItem | null => {
  for (const item of items) {
    if (item.meta?.menu?.key === key) {
      return item
    }
    if (item.children?.length) {
      const nested = findByKey(item.children, key)
      if (nested) {
        return nested
      }
    }
  }
  return null
}

export const buildMenuConfig = (manifest: RouteManifestItem[]) => {
  return buildMenuTree(manifest).tree
}
