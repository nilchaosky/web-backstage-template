import type { GetRoleListPageRequest } from '@/modules/role/contracts'

export const roleQueryKeys = {
  all: ['role'] as const,
  list: (params: GetRoleListPageRequest) => ['role', 'list', params] as const,
  detail: (id: string) => ['role', 'detail', id] as const,
}
