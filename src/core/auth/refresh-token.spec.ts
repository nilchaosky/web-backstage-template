import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('axios', () => ({
  default: {
    post: vi.fn(),
  },
}))

import axios from 'axios'
import { useSessionStore } from './session-store'
import { refreshAccessToken } from './refresh-token'

const mockedAxios = vi.mocked(axios, true)

describe('refresh-token', () => {
  beforeEach(() => {
    mockedAxios.post.mockReset()
    useSessionStore.getState().clearSession()
  })

  it('updates session after successful refresh', async () => {
    useSessionStore.getState().setSession({
      accessToken: 'expired-token',
      refreshToken: 'refresh-token',
      expiresAt: 100,
    })

    mockedAxios.post.mockResolvedValue({
      data: {
        code: 0,
        data: {
          token: 'new-access-token',
          refresh_token: 'new-refresh-token',
          expires_at: 999,
        },
      },
    })

    await expect(refreshAccessToken()).resolves.toBe('new-access-token')

    const session = useSessionStore.getState()
    expect(session.accessToken).toBe('new-access-token')
    expect(session.token).toBe('new-access-token')
    expect(session.refreshToken).toBe('new-refresh-token')
    expect(session.expiresAt).toBe(999)
    expect(session.isRefreshing).toBe(false)
    expect(mockedAxios.post).toHaveBeenCalledTimes(1)
  })

  it('accepts plain payload responses and preserves refresh token when backend omits it', async () => {
    useSessionStore.getState().setSession({
      accessToken: 'expired-token',
      refreshToken: 'refresh-token',
      expiresAt: 100,
    })

    mockedAxios.post.mockResolvedValue({
      data: {
        token: 'plain-access-token',
        expires_at: 500,
      },
    })

    await expect(refreshAccessToken()).resolves.toBe('plain-access-token')

    const session = useSessionStore.getState()
    expect(session.accessToken).toBe('plain-access-token')
    expect(session.refreshToken).toBe('refresh-token')
    expect(session.expiresAt).toBe(500)
  })

  it('deduplicates concurrent refresh requests', async () => {
    useSessionStore.getState().setSession({
      accessToken: 'expired-token',
      refreshToken: 'refresh-token',
    })

    let resolveRequest: (value: unknown) => void = () => {}
    mockedAxios.post.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve
      }) as never
    )

    const refresh1 = refreshAccessToken()
    const refresh2 = refreshAccessToken()

    expect(mockedAxios.post).toHaveBeenCalledTimes(1)
    expect(useSessionStore.getState().isRefreshing).toBe(true)

    resolveRequest({
      data: {
        code: 0,
        data: {
          token: 'shared-token',
        },
      },
    })

    await expect(Promise.all([refresh1, refresh2])).resolves.toEqual([
      'shared-token',
      'shared-token',
    ])
    expect(useSessionStore.getState().isRefreshing).toBe(false)
  })

  it('fails fast when refresh token is missing', async () => {
    useSessionStore.getState().clearSession()

    await expect(refreshAccessToken()).rejects.toMatchObject({
      kind: 'auth',
      message: expect.stringContaining('refresh token'),
    })

    expect(mockedAxios.post).not.toHaveBeenCalled()
    expect(useSessionStore.getState().isRefreshing).toBe(false)
  })

  it('fails when refresh endpoint returns a payload without token', async () => {
    useSessionStore.getState().setSession({
      accessToken: 'expired-token',
      refreshToken: 'refresh-token',
    })

    mockedAxios.post.mockResolvedValue({
      data: {
        code: 0,
        data: {},
      },
    })

    await expect(refreshAccessToken()).rejects.toMatchObject({
      kind: 'auth',
    })
    expect(useSessionStore.getState().isRefreshing).toBe(false)
  })
})
