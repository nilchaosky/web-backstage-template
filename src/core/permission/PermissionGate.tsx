import type { PropsWithChildren, ReactNode } from 'react'
import { useUserStore } from '@/core/auth/user-store'
import { matchesPermissionRequirement } from './requirements'

interface PermissionGateProps extends PropsWithChildren {
  permission?: string
  allOf?: string[]
  anyOf?: string[]
  fallback?: ReactNode
}

function PermissionGate({
  permission,
  allOf,
  anyOf,
  fallback = null,
  children,
}: PermissionGateProps) {
  const permissions = useUserStore((state) => state.userInfo?.permission ?? [])
  const passed = matchesPermissionRequirement(permissions, {
    permission,
    allOf,
    anyOf,
  })

  if (!passed) {
    return <>{fallback}</>
  }

  return <>{children}</>
}

export default PermissionGate
