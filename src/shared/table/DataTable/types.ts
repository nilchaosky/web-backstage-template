import type { ReactNode, Key } from 'react'
import type { TableAdapterType } from '@/core/table'
import type { ListQuery, ListResult } from '@/shared/types/list'

export interface SchemaProperty {
  title: string
  type: string
  placeholder?: string
  widget?: string
  props?: Record<string, unknown>
  enum?: unknown[]
  enumNames?: string[]
  default?: unknown
  [key: string]: unknown
}

export interface SearchSchema {
  type: string
  properties: Record<string, SchemaProperty>
  displayType?: string
  labelWidth?: number
  [key: string]: unknown
}

export type FetchDataFunction<T, S = unknown> = (query: ListQuery<S>) => Promise<ListResult<T>>

export type DataTableColumnAlign = 'left' | 'center' | 'right'

export interface DataTableColumn<T> {
  key?: string
  title?: ReactNode
  dataIndex?: string | number | readonly (string | number)[]
  align?: DataTableColumnAlign
  width?: number | string
  fixed?: 'left' | 'right'
  className?: string
  render?: (value: unknown, record: T, index: number) => ReactNode
  children?: DataTableColumn<T>[]
}

export interface DataTableRowSelection<T> {
  selectedRowKeys?: Key[]
  onChange?: (
    selectedRowKeys: Key[],
    selectedRows: T[],
    info: { type: 'manual' | 'single' | 'all' | 'none' | 'invert' | 'multiple' }
  ) => void
}

export interface ColumnsHookResult<T> {
  columns: DataTableColumn<T>[]
}

export interface DataTableProps<T, S = unknown> {
  adapter?: TableAdapterType
  searchSchema?: SearchSchema
  useColumnsHook: () => ColumnsHookResult<T>
  fetchData: FetchDataFunction<T, S>
  rowKey: string | ((record: T) => string)
  createModalContent?:
    | ReactNode
    | ((props: { onClose: () => void; onSuccess?: () => void }) => ReactNode)
  createModalProps?: {
    title?: string
    width?: number
    [key: string]: unknown
  }
  pagination?: {
    showSizeChanger?: boolean
    showQuickJumper?: boolean
    showTotal?: (total: number) => string
    defaultPageSize?: number
  }
  rowSelection?: boolean | DataTableRowSelection<T>
  selectedRowKeys?: Key[]
  onSelectionChange?: (selectedRowKeys: Key[]) => void
  batchActions?: ReactNode[]
  showBatchDelete?: boolean
  onBatchDelete?: (selectedRowKeys: Key[]) => void | Promise<void>
}

export interface DataTableRef {
  refresh: () => void
}
