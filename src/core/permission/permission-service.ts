const permissionCache = new Map<string, boolean>()

const buildKey = (permissions: string[], required: string): string => {
  return `${permissions.join('|')}::${required}`
}

export const hasPermission = (permissions: string[], required: string): boolean => {
  const key = buildKey(permissions, required)
  const cached = permissionCache.get(key)
  if (cached !== undefined) {
    return cached
  }
  const result = permissions.includes(required)
  permissionCache.set(key, result)
  return result
}

export const hasAnyPermission = (permissions: string[], required: string[]): boolean => {
  return required.some((item) => hasPermission(permissions, item))
}

export const hasAllPermissions = (permissions: string[], required: string[]): boolean => {
  return required.every((item) => hasPermission(permissions, item))
}

export const clearPermissionCache = () => {
  permissionCache.clear()
}
