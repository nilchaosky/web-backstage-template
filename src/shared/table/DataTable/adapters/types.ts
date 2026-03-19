import type { ReactNode } from 'react'
import type { DataTableColumn, DataTableRowSelection, SearchSchema } from '../types'

export interface DataTableAdapterRef {
  refresh: () => void | Promise<void>
}

export interface AdapterRequestResult<T> {
  data: T[]
  total: number
  success: boolean
}

export type AdapterRequestFunction<T> = (params: {
  current: number
  pageSize: number
  [key: string]: unknown
}) => Promise<AdapterRequestResult<T>>

export interface DataTableAdapterProps<T> {
  request: AdapterRequestFunction<T>
  columns: DataTableColumn<T>[]
  rowKey: string | ((record: T) => string)
  rowSelection?: DataTableRowSelection<T>
  title?: ReactNode
  pagination: {
    pageSize: number
    showSizeChanger: boolean
    showQuickJumper: boolean
    showTotal: (total: number) => string
  }
  searchSchema?: SearchSchema
  toolbarRender?: ReactNode
}
