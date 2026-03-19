import { describe, expect, it } from 'vitest'
import { normalizeHttpError } from './error-normalizer'

describe('normalizeHttpError', () => {
  it('normalizes 401 auth error', () => {
    const input = {
      isAxiosError: true,
      response: {
        status: 401,
        data: {
          message: '登录已过期',
        },
      },
      message: 'Request failed with status code 401',
    }

    const error = normalizeHttpError(input)
    expect(error.kind).toBe('auth')
    expect(error.httpStatus).toBe(401)
    expect(error.message).toBe('登录已过期')
  })

  it('normalizes network error', () => {
    const input = {
      isAxiosError: true,
      request: {},
      message: 'Network Error',
    }

    const error = normalizeHttpError(input)
    expect(error.kind).toBe('network')
    expect(error.message).toContain('网络错误')
  })

  it('passes through existing app errors without downgrading their kind', () => {
    const input = {
      kind: 'business',
      message: '用户名已存在',
      bizCode: 409,
      userDisplayable: true,
    }

    const error = normalizeHttpError(input)
    expect(error).toBe(input)
    expect(error.kind).toBe('business')
    expect(error.bizCode).toBe(409)
  })

  it('normalizes unknown errors', () => {
    const error = normalizeHttpError(new Error('boom'))
    expect(error.kind).toBe('unknown')
    expect(error.message).toBe('boom')
  })
})
