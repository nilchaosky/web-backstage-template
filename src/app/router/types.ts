import type { ComponentType, LazyExoticComponent } from 'react'

export interface MenuMeta {
  key: string
  label: string
  icon?: string
  parentKey?: string
  order?: number
}

export interface RouteMeta {
  title: string
  breadcrumb?: string | string[]
  auth?: boolean
  permission?: string
  menu?: MenuMeta
}

export interface RouteManifestItem {
  path?: string
  index?: boolean
  redirectTo?: string
  component?: LazyExoticComponent<ComponentType> | ComponentType
  meta?: RouteMeta
  children?: RouteManifestItem[]
}

export interface AppMenuItem {
  key: string
  label: string
  icon?: string
  path: string
  permission?: string
  children?: AppMenuItem[]
}
