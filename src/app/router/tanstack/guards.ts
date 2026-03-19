import { redirect } from '@tanstack/react-router'
import { getCurrentUser } from '@/modules/user/api'
import type { User } from '@/modules/user/contracts'
import type { AppRouterContext } from './context'

interface AppBeforeLoadOptions {
  context: AppRouterContext
  location: {
    pathname: string
    searchStr?: string
    hash?: string
  }
}

interface CurrentUserRequestTask {
  token: string
  promise: Promise<User>
}

let currentUserRequest: CurrentUserRequestTask | null = null

const buildRedirectTarget = (location: AppBeforeLoadOptions['location']) => {
  const pathname = location.pathname || '/'
  const search = typeof location.searchStr === 'string' ? location.searchStr : ''
  const hash = typeof location.hash === 'string' ? location.hash : ''
  return `${pathname}${search}${hash}`
}

const toLogin = (redirectPath: string) => {
  throw redirect({
    to: '/login',
    search: {
      redirect: redirectPath,
    },
  })
}

const getCurrentUserRequest = (token: string) => {
  if (!currentUserRequest || currentUserRequest.token !== token) {
    currentUserRequest = {
      token,
      promise: getCurrentUser().finally(() => {
        if (currentUserRequest?.token === token) {
          currentUserRequest = null
        }
      }),
    }
  }

  return currentUserRequest.promise
}

const ensureCurrentUserLoaded = async (
  ctx: AppBeforeLoadOptions,
  redirectPath: string,
  token: string
) => {
  const { sessionStore, userStore } = ctx.context
  const { userInfo, setUserInfo } = userStore.getState()
  if (userInfo) {
    return
  }

  try {
    const user = await getCurrentUserRequest(token)
    const { token: latestToken } = sessionStore.getState()
    if (latestToken !== token) {
      return
    }

    setUserInfo(user)
  } catch {
    const { token: latestToken } = sessionStore.getState()
    if (latestToken !== token) {
      return
    }

    toLogin(redirectPath)
  }
}

export const createAuthBeforeLoad = () => {
  return async (ctx: AppBeforeLoadOptions) => {
    const { sessionStore } = ctx.context
    const redirectPath = buildRedirectTarget(ctx.location)

    const { token } = sessionStore.getState()
    if (!token) {
      toLogin(redirectPath)
      return
    }

    await ensureCurrentUserLoaded(ctx, redirectPath, token)
  }
}

export const createPermissionBeforeLoad = (permission: string) => {
  const authBeforeLoad = createAuthBeforeLoad()

  return async (ctx: AppBeforeLoadOptions) => {
    await authBeforeLoad(ctx)
    const { hasPermission } = ctx.context.userStore.getState()
    if (!hasPermission(permission)) {
      throw redirect({ to: '/403' })
    }
  }
}
