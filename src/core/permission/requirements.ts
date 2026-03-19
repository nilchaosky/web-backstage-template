import { hasAllPermissions, hasAnyPermission, hasPermission } from './permission-service'

export interface PermissionRequirement {
  permission?: string
  allOf?: string[]
  anyOf?: string[]
}

export const matchesPermissionRequirement = (
  permissions: string[],
  requirement: PermissionRequirement
) => {
  const passSingle = requirement.permission
    ? hasPermission(permissions, requirement.permission)
    : true
  const passAll = requirement.allOf ? hasAllPermissions(permissions, requirement.allOf) : true
  const passAny = requirement.anyOf ? hasAnyPermission(permissions, requirement.anyOf) : true

  return passSingle && passAll && passAny
}
