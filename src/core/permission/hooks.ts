import { useUserStore } from '@/core/auth/user-store'
import { hasAllPermissions, hasAnyPermission, hasPermission } from './permission-service'
import type { PermissionRequirement } from './requirements'
import { matchesPermissionRequirement } from './requirements'

export const usePermission = () => {
  const permissions = useUserStore((state) => state.userInfo?.permission ?? [])

  return {
    hasPermission: (permission: string) => hasPermission(permissions, permission),
    hasAnyPermission: (required: string[]) => hasAnyPermission(permissions, required),
    hasAllPermissions: (required: string[]) => hasAllPermissions(permissions, required),
    matchesRequirement: (required: PermissionRequirement) =>
      matchesPermissionRequirement(permissions, required),
  }
}
