import { describe, expect, it } from 'vitest'
import { buildRedirectTarget } from './redirect-target'

describe('buildRedirectTarget', () => {
  it('preserves search and normalizes hash without a leading number sign', () => {
    expect(
      buildRedirectTarget({
        pathname: '/permission/user',
        searchStr: '?page=2',
        hash: 'tab',
      })
    ).toBe('/permission/user?page=2#tab')
  })

  it('accepts hashes that already include the leading number sign', () => {
    expect(
      buildRedirectTarget({
        pathname: '/permission/user',
        hash: '#tab',
      })
    ).toBe('/permission/user#tab')
  })
})
