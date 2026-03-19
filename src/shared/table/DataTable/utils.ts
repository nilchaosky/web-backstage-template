import type { ListQuery } from '@/shared/types/list'

export const compactSearchParams = <T extends Record<string, unknown>>(params: T) => {
  const filteredParams: Record<string, unknown> = {}

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      filteredParams[key] = value
    }
  })

  return filteredParams
}

export const toListQuery = <S>(params: {
  current: number
  pageSize: number
  [key: string]: unknown
}): ListQuery<S> => {
  const { current, pageSize, ...searchParams } = params
  const input = compactSearchParams(searchParams)

  return {
    current,
    size: pageSize,
    input: Object.keys(input).length > 0 ? (input as S) : undefined,
  }
}
