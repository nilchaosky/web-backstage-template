import type { RowSelectionState } from '@tanstack/react-table'
import type { Key } from 'react'

interface MergeSelectedRowKeysOptions<T> {
  records: T[]
  rowKey: string | ((record: T) => string)
  controlledSelectedRowKeys: Key[]
  nextState: RowSelectionState
}

export const getRecordKey = <T>(rowKey: string | ((record: T) => string), record: T) => {
  if (typeof rowKey === 'function') {
    return String(rowKey(record))
  }

  return String((record as Record<string, unknown>)[rowKey])
}

export const mergeSelectedRowKeys = <T>({
  records,
  rowKey,
  controlledSelectedRowKeys,
  nextState,
}: MergeSelectedRowKeysOptions<T>) => {
  const currentPageKeys = new Set(records.map((record) => getRecordKey(rowKey, record)))
  const preservedKeys = controlledSelectedRowKeys
    .map(String)
    .filter((key) => !currentPageKeys.has(key))
  const selectedRows = records.filter((record) => nextState[getRecordKey(rowKey, record)])
  const selectedKeys = [
    ...preservedKeys,
    ...selectedRows.map((record) => getRecordKey(rowKey, record)),
  ]

  return {
    selectedKeys,
    selectedRows,
  }
}

export const resolvePaginationChange = ({
  page,
  pageSize,
  currentPageSize,
}: {
  page: number
  pageSize: number
  currentPageSize: number
}) => {
  return {
    current: pageSize !== currentPageSize ? 1 : page,
    pageSize,
  }
}
