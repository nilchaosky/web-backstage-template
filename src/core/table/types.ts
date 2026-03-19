export const TABLE_ADAPTER_TYPES = ['tanstack'] as const

export type TableAdapterType = (typeof TABLE_ADAPTER_TYPES)[number]
