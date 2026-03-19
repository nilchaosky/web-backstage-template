export { default as PermissionGate } from './PermissionGate'
export { usePermission } from './hooks'
export { createAuthBeforeLoad, createPermissionBeforeLoad } from './guards'
export {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  clearPermissionCache,
} from './permission-service'
export { matchesPermissionRequirement } from './requirements'
export type { PermissionRequirement } from './requirements'
