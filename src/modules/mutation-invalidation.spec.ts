import { beforeEach, describe, expect, it, vi } from 'vitest'

const { useMutationMock, useQueryClientMock, invalidateQueriesMock } = vi.hoisted(() => ({
  useMutationMock: vi.fn(),
  useQueryClientMock: vi.fn(),
  invalidateQueriesMock: vi.fn(),
}))

vi.mock('@tanstack/react-query', () => ({
  useMutation: useMutationMock,
  useQueryClient: useQueryClientMock,
}))

vi.mock('@/modules/user/api', () => ({
  createUser: vi.fn(),
  updateUser: vi.fn(),
  deleteUser: vi.fn(),
  batchDeleteUser: vi.fn(),
}))

vi.mock('@/modules/role/api', () => ({
  createRole: vi.fn(),
  deleteRole: vi.fn(),
  batchDeleteRole: vi.fn(),
}))

vi.mock('@/modules/department/api', () => ({
  createDepartment: vi.fn(),
  updateDepartment: vi.fn(),
  deleteDepartment: vi.fn(),
  batchDeleteDepartment: vi.fn(),
}))

vi.mock('@/modules/position/api', () => ({
  createPosition: vi.fn(),
  updatePosition: vi.fn(),
  deletePosition: vi.fn(),
  batchDeletePosition: vi.fn(),
}))

import {
  useBatchDeleteUserMutation,
  useCreateUserMutation,
  useDeleteUserMutation,
  useUpdateUserMutation,
} from '@/modules/user/mutations'
import {
  useBatchDeleteRoleMutation,
  useCreateRoleMutation,
  useDeleteRoleMutation,
} from '@/modules/role/mutations'
import {
  useBatchDeleteDepartmentMutation,
  useCreateDepartmentMutation,
  useDeleteDepartmentMutation,
  useUpdateDepartmentMutation,
} from '@/modules/department/mutations'
import {
  useBatchDeletePositionMutation,
  useCreatePositionMutation,
  useDeletePositionMutation,
  useUpdatePositionMutation,
} from '@/modules/position/mutations'
import { userQueryKeys } from '@/modules/user/query-keys'
import { roleQueryKeys } from '@/modules/role/query-keys'
import { departmentQueryKeys } from '@/modules/department/query-keys'
import { positionQueryKeys } from '@/modules/position/query-keys'

interface MutationCase {
  name: string
  hookFactory: () => unknown
  expectedQueryKey: readonly string[]
}

interface CapturedMutationOptions {
  onSuccess?: () => void | Promise<void>
}

const runMutationInvalidationCase = async ({
  name,
  hookFactory,
  expectedQueryKey,
}: MutationCase) => {
  const mutateAsync = vi.fn()
  let capturedOptions: CapturedMutationOptions | null = null

  useMutationMock.mockImplementation((options: CapturedMutationOptions) => {
    capturedOptions = options
    return { mutateAsync }
  })

  hookFactory()

  expect(useMutationMock, `${name} should register a mutation`).toHaveBeenCalledTimes(1)
  const capturedOptionsValue = capturedOptions as CapturedMutationOptions | null
  if (!capturedOptionsValue) {
    throw new Error(`${name} should capture mutation options`)
  }

  const { onSuccess } = capturedOptionsValue
  expect(onSuccess, `${name} should provide onSuccess`).toBeTypeOf('function')

  await onSuccess?.()

  expect(invalidateQueriesMock, `${name} should invalidate module queries`).toHaveBeenCalledTimes(1)
  expect(invalidateQueriesMock).toHaveBeenCalledWith({ queryKey: expectedQueryKey })
}

describe('module mutation invalidation', () => {
  beforeEach(() => {
    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()
    useQueryClientMock.mockReset()
    useQueryClientMock.mockReturnValue({
      invalidateQueries: invalidateQueriesMock,
    })
  })

  it('invalidates user queries after create/update/delete/batch delete', async () => {
    await runMutationInvalidationCase({
      name: 'useCreateUserMutation',
      hookFactory: useCreateUserMutation,
      expectedQueryKey: userQueryKeys.all,
    })

    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()

    await runMutationInvalidationCase({
      name: 'useUpdateUserMutation',
      hookFactory: useUpdateUserMutation,
      expectedQueryKey: userQueryKeys.all,
    })

    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()

    await runMutationInvalidationCase({
      name: 'useDeleteUserMutation',
      hookFactory: useDeleteUserMutation,
      expectedQueryKey: userQueryKeys.all,
    })

    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()

    await runMutationInvalidationCase({
      name: 'useBatchDeleteUserMutation',
      hookFactory: useBatchDeleteUserMutation,
      expectedQueryKey: userQueryKeys.all,
    })
  })

  it('invalidates role queries after create/delete/batch delete', async () => {
    await runMutationInvalidationCase({
      name: 'useCreateRoleMutation',
      hookFactory: useCreateRoleMutation,
      expectedQueryKey: roleQueryKeys.all,
    })

    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()

    await runMutationInvalidationCase({
      name: 'useDeleteRoleMutation',
      hookFactory: useDeleteRoleMutation,
      expectedQueryKey: roleQueryKeys.all,
    })

    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()

    await runMutationInvalidationCase({
      name: 'useBatchDeleteRoleMutation',
      hookFactory: useBatchDeleteRoleMutation,
      expectedQueryKey: roleQueryKeys.all,
    })
  })

  it('invalidates department queries after create/update/delete/batch delete', async () => {
    await runMutationInvalidationCase({
      name: 'useCreateDepartmentMutation',
      hookFactory: useCreateDepartmentMutation,
      expectedQueryKey: departmentQueryKeys.all,
    })

    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()

    await runMutationInvalidationCase({
      name: 'useUpdateDepartmentMutation',
      hookFactory: useUpdateDepartmentMutation,
      expectedQueryKey: departmentQueryKeys.all,
    })

    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()

    await runMutationInvalidationCase({
      name: 'useDeleteDepartmentMutation',
      hookFactory: useDeleteDepartmentMutation,
      expectedQueryKey: departmentQueryKeys.all,
    })

    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()

    await runMutationInvalidationCase({
      name: 'useBatchDeleteDepartmentMutation',
      hookFactory: useBatchDeleteDepartmentMutation,
      expectedQueryKey: departmentQueryKeys.all,
    })
  })

  it('invalidates position queries after create/update/delete/batch delete', async () => {
    await runMutationInvalidationCase({
      name: 'useCreatePositionMutation',
      hookFactory: useCreatePositionMutation,
      expectedQueryKey: positionQueryKeys.all,
    })

    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()

    await runMutationInvalidationCase({
      name: 'useUpdatePositionMutation',
      hookFactory: useUpdatePositionMutation,
      expectedQueryKey: positionQueryKeys.all,
    })

    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()

    await runMutationInvalidationCase({
      name: 'useDeletePositionMutation',
      hookFactory: useDeletePositionMutation,
      expectedQueryKey: positionQueryKeys.all,
    })

    useMutationMock.mockReset()
    invalidateQueriesMock.mockReset()

    await runMutationInvalidationCase({
      name: 'useBatchDeletePositionMutation',
      hookFactory: useBatchDeletePositionMutation,
      expectedQueryKey: positionQueryKeys.all,
    })
  })
})
