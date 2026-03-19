import type { GetPositionListPageRequest } from '@/modules/position/contracts'

export const positionQueryKeys = {
  all: ['position'] as const,
  list: (params: GetPositionListPageRequest) => ['position', 'list', params] as const,
  detail: (id: string) => ['position', 'detail', id] as const,
}
