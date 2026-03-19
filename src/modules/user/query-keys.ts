import type { GetUserListPageRequest } from '@/modules/user/contracts'

export const userQueryKeys = {
  all: ['user'] as const,
  list: (params: GetUserListPageRequest) => ['user', 'list', params] as const,
  detail: (id: string) => ['user', 'detail', id] as const,
}
