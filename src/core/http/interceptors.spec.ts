import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useSessionStore } from '@/core/auth/session-store'

const { performLogout, refreshAccessToken, feedbackError, normalizeHttpError } = vi.hoisted(() => ({
  performLogout: vi.fn(),
  refreshAccessToken: vi.fn(),
  feedbackError: vi.fn(),
  normalizeHttpError: vi.fn(),
}))

vi.mock('@/core/auth/session-manager', () => ({
  performLogout,
}))

vi.mock('@/core/auth/refresh-token', () => ({
  refreshAccessToken,
}))

vi.mock('@/core/runtime/feedback', () => ({
  feedbackService: {
    error: feedbackError,
  },
}))

vi.mock('./error-normalizer', () => ({
  normalizeHttpError,
}))

import { applyRequestInterceptors, applyResponseInterceptors } from './interceptors'

type RequestHandler = (value: unknown) => unknown

type MockAxiosClient = {
  interceptors: {
    request: {
      use: ReturnType<typeof vi.fn>
    }
    response: {
      use: ReturnType<typeof vi.fn>
    }
  }
  request: ReturnType<typeof vi.fn>
}

const createMockClient = () => {
  const handlers: {
    requestFulfilled?: RequestHandler
    requestRejected?: RequestHandler
    responseFulfilled?: RequestHandler
    responseRejected?: RequestHandler
  } = {}

  const client: MockAxiosClient = {
    interceptors: {
      request: {
        use: vi.fn((fulfilled, rejected) => {
          handlers.requestFulfilled = fulfilled as RequestHandler
          handlers.requestRejected = rejected as RequestHandler
          return 0
        }),
      },
      response: {
        use: vi.fn((fulfilled, rejected) => {
          handlers.responseFulfilled = fulfilled as RequestHandler
          handlers.responseRejected = rejected as RequestHandler
          return 0
        }),
      },
    },
    request: vi.fn(),
  }

  return { client, handlers }
}

describe('http interceptors', () => {
  beforeEach(() => {
    useSessionStore.getState().clearSession()
    performLogout.mockReset()
    refreshAccessToken.mockReset()
    feedbackError.mockReset()
    normalizeHttpError.mockReset()
  })

  it('injects bearer token into authorized requests', async () => {
    useSessionStore.getState().setSession({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    })

    const { client, handlers } = createMockClient()
    applyRequestInterceptors(client as never)

    const config = await handlers.requestFulfilled?.({
      headers: {},
      meta: {},
    })

    expect((config as { headers: { Authorization?: string } }).headers.Authorization).toBe(
      'Bearer access-token'
    )
  })

  it('does not inject bearer token when request opts out of auth', async () => {
    useSessionStore.getState().setSession({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    })

    const { client, handlers } = createMockClient()
    applyRequestInterceptors(client as never)

    const config = await handlers.requestFulfilled?.({
      headers: {},
      meta: {
        skipAuth: true,
      },
    })

    expect(
      (config as { headers: { Authorization?: string } }).headers.Authorization
    ).toBeUndefined()
  })

  it('returns raw response when rawResponse meta is enabled', async () => {
    const { client, handlers } = createMockClient()
    applyResponseInterceptors(client as never)

    const response = {
      config: {
        meta: {
          rawResponse: true,
        },
      },
      data: {
        code: 0,
        data: {
          ok: true,
        },
      },
    }

    expect(handlers.responseFulfilled?.(response)).toBe(response)
  })

  it('unwraps business response payload when request succeeds', async () => {
    const { client, handlers } = createMockClient()
    applyResponseInterceptors(client as never)

    const response = {
      config: {},
      data: {
        code: 0,
        data: {
          records: [],
          total: 0,
        },
      },
    }

    expect(handlers.responseFulfilled?.(response)).toEqual({
      ...response,
      data: {
        records: [],
        total: 0,
      },
    })
  })

  it('surfaces business-code failures thrown from fulfilled responses', async () => {
    const normalizedError = {
      kind: 'business',
      message: '用户名已存在',
      userDisplayable: true,
    }
    normalizeHttpError.mockReturnValue(normalizedError)

    const { client, handlers } = createMockClient()
    applyResponseInterceptors(client as never)

    const response = {
      config: {
        url: '/user',
        headers: {},
      },
      data: {
        code: 409,
        message: '用户名已存在',
        data: null,
      },
    }

    await expect(handlers.responseFulfilled?.(response)).rejects.toEqual(normalizedError)
    expect(normalizeHttpError).toHaveBeenCalledTimes(1)
    expect(feedbackError).toHaveBeenCalledWith('用户名已存在')
  })

  it('retries a 401 request after refreshing the token', async () => {
    const normalizedError = {
      kind: 'auth',
      message: '登录已过期',
      userDisplayable: true,
    }
    normalizeHttpError.mockReturnValue(normalizedError)
    refreshAccessToken.mockResolvedValue('new-access-token')

    const { client, handlers } = createMockClient()
    client.request.mockResolvedValue({ ok: true })
    applyResponseInterceptors(client as never)

    const error = {
      response: { status: 401 },
      config: {
        url: '/user/list/page',
        headers: {},
      },
    }

    await expect(handlers.responseRejected?.(error)).resolves.toEqual({ ok: true })
    expect(refreshAccessToken).toHaveBeenCalledTimes(1)
    expect(client.request).toHaveBeenCalledTimes(1)
    expect(client.request).toHaveBeenCalledWith(
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer new-access-token',
        }),
        _retry: true,
      })
    )
    expect(performLogout).not.toHaveBeenCalled()
    expect(feedbackError).not.toHaveBeenCalled()
  })

  it('logs out and surfaces normalized error when token refresh fails', async () => {
    const normalizedError = {
      kind: 'auth',
      message: '登录已过期',
      userDisplayable: true,
    }
    normalizeHttpError.mockReturnValue(normalizedError)
    refreshAccessToken.mockRejectedValue(new Error('refresh failed'))

    const { client, handlers } = createMockClient()
    applyResponseInterceptors(client as never)

    const error = {
      response: { status: 401 },
      config: {
        url: '/user/list/page',
        headers: {},
      },
    }

    await expect(handlers.responseRejected?.(error)).rejects.toEqual(normalizedError)
    expect(refreshAccessToken).toHaveBeenCalledTimes(1)
    expect(performLogout).toHaveBeenCalledTimes(1)
    expect(feedbackError).toHaveBeenCalledWith('登录已过期')
  })

  it('logs out immediately when a retried 401 request fails again', async () => {
    const normalizedError = {
      kind: 'auth',
      message: '登录已过期',
      userDisplayable: true,
    }
    normalizeHttpError.mockReturnValue(normalizedError)

    const { client, handlers } = createMockClient()
    applyResponseInterceptors(client as never)

    const error = {
      response: { status: 401 },
      config: {
        url: '/user/list/page',
        headers: {},
        _retry: true,
      },
    }

    await expect(handlers.responseRejected?.(error)).rejects.toEqual(normalizedError)
    expect(refreshAccessToken).not.toHaveBeenCalled()
    expect(performLogout).toHaveBeenCalledTimes(1)
    expect(feedbackError).toHaveBeenCalledWith('登录已过期')
  })

  it('respects skipGlobalError and avoids global feedback', async () => {
    const normalizedError = {
      kind: 'business',
      message: '岗位编码重复',
      userDisplayable: true,
    }
    normalizeHttpError.mockReturnValue(normalizedError)

    const { client, handlers } = createMockClient()
    applyResponseInterceptors(client as never)

    const error = {
      response: { status: 400 },
      config: {
        url: '/position',
        headers: {},
        meta: {
          skipGlobalError: true,
        },
      },
    }

    await expect(handlers.responseRejected?.(error)).rejects.toEqual(normalizedError)
    expect(feedbackError).not.toHaveBeenCalled()
  })

  it('does not retry login requests on 401', async () => {
    const normalizedError = {
      kind: 'auth',
      message: '用户名或密码错误',
      userDisplayable: true,
    }
    normalizeHttpError.mockReturnValue(normalizedError)

    const { client, handlers } = createMockClient()
    applyResponseInterceptors(client as never)

    const error = {
      response: { status: 401 },
      config: {
        url: '/login',
        headers: {},
      },
    }

    await expect(handlers.responseRejected?.(error)).rejects.toEqual(normalizedError)
    expect(refreshAccessToken).not.toHaveBeenCalled()
    expect(client.request).not.toHaveBeenCalled()
    expect(performLogout).not.toHaveBeenCalled()
    expect(feedbackError).toHaveBeenCalledWith('用户名或密码错误')
  })
})
