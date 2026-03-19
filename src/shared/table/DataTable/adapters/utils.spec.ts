import { describe, expect, it } from 'vitest'
import { getRecordKey, mergeSelectedRowKeys, resolvePaginationChange } from './utils'

interface MockRecord {
  id: string
  name: string
}

describe('TanStack table adapter utils', () => {
  it('resolves record key from string key or callback', () => {
    const record = { id: 'u_1', name: 'Alice' }

    expect(getRecordKey('id', record)).toBe('u_1')
    expect(getRecordKey((item: MockRecord) => item.name, record)).toBe('Alice')
  })

  it('preserves off-page selection when current page selection changes', () => {
    const records: MockRecord[] = [
      { id: 'u_2', name: 'Bob' },
      { id: 'u_3', name: 'Carol' },
      { id: 'u_4', name: 'Dylan' },
    ]

    expect(
      mergeSelectedRowKeys({
        records,
        rowKey: 'id',
        controlledSelectedRowKeys: ['u_1', 'u_2'],
        nextState: {
          u_3: true,
          u_4: true,
        },
      })
    ).toEqual({
      selectedKeys: ['u_1', 'u_3', 'u_4'],
      selectedRows: [
        { id: 'u_3', name: 'Carol' },
        { id: 'u_4', name: 'Dylan' },
      ],
    })
  })

  it('returns to page 1 when page size changes', () => {
    expect(
      resolvePaginationChange({
        page: 4,
        pageSize: 20,
        currentPageSize: 10,
      })
    ).toEqual({
      current: 1,
      pageSize: 20,
    })

    expect(
      resolvePaginationChange({
        page: 4,
        pageSize: 10,
        currentPageSize: 10,
      })
    ).toEqual({
      current: 4,
      pageSize: 10,
    })
  })
})
