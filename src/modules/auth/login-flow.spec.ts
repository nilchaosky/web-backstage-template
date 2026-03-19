import { describe, expect, it, vi } from 'vitest'
import { resolvePostLoginRedirect, submitLoginFlow } from './login-flow'

describe('login-flow', () => {
  it('falls back to dashboard when redirect is missing', () => {
    expect(resolvePostLoginRedirect(undefined)).toBe('/dashboard')
    expect(resolvePostLoginRedirect(null)).toBe('/dashboard')
    expect(resolvePostLoginRedirect('')).toBe('/dashboard')
  })

  it('uses internal redirect paths as-is', () => {
    expect(resolvePostLoginRedirect('/permission/user?page=2')).toBe('/permission/user?page=2')
    expect(resolvePostLoginRedirect('/permission/user?page=2#tab')).toBe(
      '/permission/user?page=2#tab'
    )
  })

  it('rejects non-internal redirect targets', () => {
    expect(resolvePostLoginRedirect('https://example.com')).toBe('/dashboard')
    expect(resolvePostLoginRedirect('//example.com')).toBe('/dashboard')
    expect(resolvePostLoginRedirect('permission/user')).toBe('/dashboard')
  })

  it('persists session, user id and navigates after login success', async () => {
    const authenticate = vi.fn().mockResolvedValue({
      token: 'access-token',
      refresh_token: 'refresh-token',
      id: 'user-1',
    })
    const setToken = vi.fn()
    const setId = vi.fn()
    const notifySuccess = vi.fn()
    const navigate = vi.fn().mockResolvedValue(undefined)

    await expect(
      submitLoginFlow({
        values: {
          username: 'tester',
          password: '123456',
        },
        redirect: '/permission/user?page=2#tab',
        deps: {
          authenticate,
          setToken,
          setId,
          notifySuccess,
          navigate,
        },
      })
    ).resolves.toMatchObject({ id: 'user-1' })

    expect(authenticate).toHaveBeenCalledWith({
      username: 'tester',
      password: '123456',
    })
    expect(setToken).toHaveBeenCalledWith('access-token', 'refresh-token')
    expect(setId).toHaveBeenCalledWith('user-1')
    expect(notifySuccess).toHaveBeenCalledWith('登录成功')
    expect(navigate).toHaveBeenCalledWith('/permission/user?page=2#tab', { replace: true })
  })
})
