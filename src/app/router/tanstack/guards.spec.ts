import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@tanstack/react-router', () => ({
  redirect: vi.fn((options: unknown) => ({
    __redirect: true,
    ...(options as Record<string, unknown>),
  })),
}))

vi.mock('@/modules/user/api', () => ({
  getCurrentUser: vi.fn(),
}))

import { redirect } from '@tanstack/react-router'
import { getCurrentUser } from '@/modules/user/api'
import { createAuthBeforeLoad, createPermissionBeforeLoad } from './guards'

interface BuildContextOptions {
  token?: string | null
  userInfo?: Record<string, unknown> | null
  hasPermission?: boolean
}

type BeforeLoadContext = Parameters<ReturnType<typeof createAuthBeforeLoad>>[0]

const createBeforeLoadContext = (options: BuildContextOptions = {}) => {
  let currentUserInfo = options.userInfo ?? null
  const setUserInfo = vi.fn((user: Record<string, unknown>) => {
    currentUserInfo = user
  })
  const hasPermission = vi.fn(() => options.hasPermission ?? false)

  const context = {
    context: {
      queryClient: {} as never,
      sessionStore: {
        getState: () => ({
          token: options.token ?? null,
        }),
      },
      userStore: {
        getState: () => ({
          userInfo: currentUserInfo,
          setUserInfo,
          hasPermission,
        }),
      },
    },
    location: {
      pathname: '/permission/user',
      searchStr: '?page=2',
      hash: '#tab',
    },
  } as unknown as BeforeLoadContext

  return {
    context,
    setUserInfo,
    hasPermission,
    getUserInfo: () => currentUserInfo,
  }
}

describe('tanstack guards', () => {
  const mockedGetCurrentUser = vi.mocked(getCurrentUser)
  const mockedRedirect = vi.mocked(redirect)

  beforeEach(() => {
    mockedGetCurrentUser.mockReset()
    mockedRedirect.mockClear()
  })

  it('redirects to login with full current path when token is missing', async () => {
    const { context } = createBeforeLoadContext({
      token: null,
    })

    await expect(createAuthBeforeLoad()(context)).rejects.toMatchObject({
      __redirect: true,
      to: '/login',
      search: {
        redirect: '/permission/user?page=2#tab',
      },
    })
  })

  it('loads current user when token exists and user info is absent', async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: 'user-1',
      username: 'tester',
    } as never)

    const { context, setUserInfo, getUserInfo } = createBeforeLoadContext({
      token: 'token',
      userInfo: null,
    })

    await expect(createAuthBeforeLoad()(context)).resolves.toBeUndefined()
    expect(mockedGetCurrentUser).toHaveBeenCalledTimes(1)
    expect(setUserInfo).toHaveBeenCalledTimes(1)
    expect(getUserInfo()).toMatchObject({
      id: 'user-1',
    })
  })

  it('redirects to login when loading current user fails', async () => {
    mockedGetCurrentUser.mockRejectedValue(new Error('401'))

    const { context } = createBeforeLoadContext({
      token: 'token',
      userInfo: null,
    })

    await expect(createAuthBeforeLoad()(context)).rejects.toMatchObject({
      __redirect: true,
      to: '/login',
      search: {
        redirect: '/permission/user?page=2#tab',
      },
    })
  })

  it('redirects to 403 when permission check fails', async () => {
    mockedGetCurrentUser.mockResolvedValue({
      id: 'user-1',
      username: 'tester',
    } as never)

    const { context, hasPermission } = createBeforeLoadContext({
      token: 'token',
      userInfo: null,
      hasPermission: false,
    })

    await expect(createPermissionBeforeLoad('permission.user')(context)).rejects.toMatchObject({
      __redirect: true,
      to: '/403',
    })
    expect(hasPermission).toHaveBeenCalledWith('permission.user')
  })

  it('passes permission guard when user has the required permission', async () => {
    const { context, hasPermission } = createBeforeLoadContext({
      token: 'token',
      userInfo: { id: 'user-2' },
      hasPermission: true,
    })

    await expect(createPermissionBeforeLoad('permission.user')(context)).resolves.toBeUndefined()
    expect(mockedGetCurrentUser).not.toHaveBeenCalled()
    expect(hasPermission).toHaveBeenCalledWith('permission.user')
  })

  it('deduplicates concurrent current-user requests', async () => {
    let resolveUser: (value: unknown) => void = () => {}
    const pendingRequest = new Promise((resolve) => {
      resolveUser = resolve
    })
    mockedGetCurrentUser.mockReturnValue(pendingRequest as never)

    const { context } = createBeforeLoadContext({
      token: 'token',
      userInfo: null,
    })
    const beforeLoad = createAuthBeforeLoad()

    const request1 = beforeLoad(context)
    const request2 = beforeLoad(context)

    expect(mockedGetCurrentUser).toHaveBeenCalledTimes(1)

    resolveUser({
      id: 'user-3',
      username: 'tester',
    })
    await Promise.all([request1, request2])
  })

  it('starts a fresh current-user request after the session token changes', async () => {
    let resolveFirstUser: (value: unknown) => void = () => {}
    let resolveSecondUser: (value: unknown) => void = () => {}
    const firstPendingRequest = new Promise((resolve) => {
      resolveFirstUser = resolve
    })
    const secondPendingRequest = new Promise((resolve) => {
      resolveSecondUser = resolve
    })

    mockedGetCurrentUser
      .mockReturnValueOnce(firstPendingRequest as never)
      .mockReturnValueOnce(secondPendingRequest as never)

    const firstContext = createBeforeLoadContext({
      token: 'token-a',
      userInfo: null,
    })
    const secondContext = createBeforeLoadContext({
      token: 'token-b',
      userInfo: null,
    })
    const beforeLoad = createAuthBeforeLoad()

    const firstRequest = beforeLoad(firstContext.context)
    const secondRequest = beforeLoad(secondContext.context)

    expect(mockedGetCurrentUser).toHaveBeenCalledTimes(2)

    resolveFirstUser({
      id: 'user-a',
      username: 'alice',
    })
    resolveSecondUser({
      id: 'user-b',
      username: 'bob',
    })

    await Promise.all([firstRequest, secondRequest])

    expect(firstContext.getUserInfo()).toMatchObject({
      id: 'user-a',
    })
    expect(secondContext.getUserInfo()).toMatchObject({
      id: 'user-b',
    })
  })
})
