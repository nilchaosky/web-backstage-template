import { routeManifest } from './manifest'
import { buildAppRouter, buildMenuConfig } from './build-router'

export const router = buildAppRouter(routeManifest)
export const appMenuConfig = buildMenuConfig(routeManifest)
