import { describe, expect, it } from 'vitest'
import { compactSearchParams, toListQuery } from './utils'

describe('DataTable utils', () => {
  it('keeps valid search params while dropping empty values', () => {
    expect(
      compactSearchParams({
        keyword: 'alice',
        status: 0,
        enabled: false,
        emptyString: '',
        nothing: null,
        missing: undefined,
      })
    ).toEqual({
      keyword: 'alice',
      status: 0,
      enabled: false,
    })
  })

  it('builds canonical list query with optional input payload', () => {
    expect(
      toListQuery<{ keyword: string; status: number }>({
        current: 2,
        pageSize: 20,
        keyword: 'alice',
        status: 1,
      })
    ).toEqual({
      current: 2,
      size: 20,
      input: {
        keyword: 'alice',
        status: 1,
      },
    })
  })

  it('omits input when no effective search params remain', () => {
    expect(
      toListQuery({
        current: 1,
        pageSize: 10,
        keyword: '',
        status: undefined,
      })
    ).toEqual({
      current: 1,
      size: 10,
      input: undefined,
    })
  })
})
