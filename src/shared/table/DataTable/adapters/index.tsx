import type { TableAdapterType } from '@/core/table'
import { TanStackTableAdapter } from './TanStackTableAdapter'

export const DEFAULT_TABLE_ADAPTER: TableAdapterType = 'tanstack'

const adapterRegistry = {
  tanstack: TanStackTableAdapter,
} as const

export const resolveTableAdapter = (adapter?: TableAdapterType) => {
  return adapterRegistry[adapter ?? DEFAULT_TABLE_ADAPTER]
}

export type { AdapterRequestFunction, DataTableAdapterProps, DataTableAdapterRef } from './types'
