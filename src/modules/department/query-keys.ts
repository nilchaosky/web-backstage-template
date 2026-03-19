import type { GetDepartmentListPageRequest } from '@/modules/department/contracts'

export const departmentQueryKeys = {
  all: ['department'] as const,
  list: (params: GetDepartmentListPageRequest) => ['department', 'list', params] as const,
  detail: (id: string) => ['department', 'detail', id] as const,
}
