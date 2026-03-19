import { useState, useCallback, useRef } from 'react'
import type { Key } from 'react'
import type { DataTableRef } from '@/shared/table/DataTable'

export function useDataTable() {
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([])
  const dataTableRef = useRef<DataTableRef>(null)

  const handleSelectionChange = useCallback((keys: Key[]) => {
    setSelectedRowKeys(keys)
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedRowKeys([])
  }, [])

  const removeFromSelection = useCallback((id: Key) => {
    setSelectedRowKeys((prev) => prev.filter((key) => key !== id))
  }, [])

  const refresh = useCallback(() => {
    dataTableRef.current?.refresh()
  }, [])

  return {
    selectedRowKeys,
    setSelectedRowKeys,
    dataTableRef,
    handleSelectionChange,
    clearSelection,
    removeFromSelection,
    refresh,
  }
}
