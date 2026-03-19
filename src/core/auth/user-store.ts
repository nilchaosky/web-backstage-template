import { create } from 'zustand'
import { clearPermissionCache, hasPermission as checkPermission } from '@/core/permission'
import type { User } from '@/modules/user/contracts'

interface UserState {
  id: string | null
  userInfo: User | null
  setId: (id: string) => void
  setUserInfo: (info: User) => void
  clearUserInfo: () => void
  hasPermission: (permission: string) => boolean
}

export const useUserStore = create<UserState>((set, get) => ({
  id: null,
  userInfo: null,
  setId: (id) => {
    clearPermissionCache()
    set({ id })
  },
  setUserInfo: (info) => {
    clearPermissionCache()
    set({ userInfo: info })
  },
  clearUserInfo: () => {
    clearPermissionCache()
    set({ userInfo: null, id: null })
  },
  hasPermission: (permission: string) => {
    const { userInfo } = get()
    if (!userInfo || userInfo.permission.length === 0) {
      return false
    }
    return checkPermission(userInfo.permission, permission)
  },
}))
