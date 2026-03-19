import { useCallback } from 'react'
import { App } from 'antd'
import { useQueryClient } from '@tanstack/react-query'
import type { ListQuery, ListResult } from '@/shared/types/list'
import type { GetUserListPageRequest, User } from '@/modules/user/contracts'
import DataTable from '@/shared/table/DataTable'
import { useDataTable } from '@/shared/table/hooks/useDataTable'
import { useUserColumns } from '@/modules/user/columns'
import { useBatchDeleteUserMutation } from '@/modules/user/mutations'
import { fetchUserListPage } from '@/modules/user/queries'
import { userSearchSchema } from '@/modules/user/schema'
import CreateUserForm from '@/modules/user/components/CreateUserForm'

interface SearchInput {
  username?: string
  status?: number
}

function UserManagementPage() {
  const { message: messageApi } = App.useApp()
  const queryClient = useQueryClient()
  const batchDeleteMutation = useBatchDeleteUserMutation()
  const {
    selectedRowKeys,
    dataTableRef,
    handleSelectionChange,
    clearSelection,
    removeFromSelection,
    refresh,
  } = useDataTable()

  const handleBatchDelete = useCallback(async () => {
    if (selectedRowKeys.length === 0) {
      messageApi.warning('请选择要删除的用户')
      return
    }

    await batchDeleteMutation.mutateAsync({ ids: selectedRowKeys.map(String) })
    messageApi.success(`成功删除 ${selectedRowKeys.length} 个用户`)
    clearSelection()
    refresh()
  }, [batchDeleteMutation, selectedRowKeys, messageApi, clearSelection, refresh])

  const useColumnsHook = () => {
    return useUserColumns({
      onRefresh: refresh,
      onRemoveFromSelection: removeFromSelection,
    })
  }

  const fetchData = async (query: ListQuery<SearchInput>): Promise<ListResult<User>> => {
    const request: GetUserListPageRequest = {
      current: query.current,
      size: query.size,
      input: query.input
        ? {
            username: query.input.username,
            status: query.input.status,
          }
        : undefined,
    }

    const data = await fetchUserListPage(queryClient, request)
    return {
      records: data.records,
      total: data.total,
    }
  }

  return (
    <DataTable<User, SearchInput>
      ref={dataTableRef}
      adapter="tanstack"
      searchSchema={userSearchSchema}
      useColumnsHook={useColumnsHook}
      fetchData={fetchData}
      rowKey="id"
      createModalContent={(props) => <CreateUserForm {...props} />}
      createModalProps={{
        title: '新增用户',
        width: 600,
        centered: true,
      }}
      rowSelection={true}
      selectedRowKeys={selectedRowKeys}
      onSelectionChange={handleSelectionChange}
      showBatchDelete={true}
      onBatchDelete={handleBatchDelete}
      pagination={{
        defaultPageSize: 10,
        showSizeChanger: true,
        showQuickJumper: true,
      }}
    />
  )
}

export default UserManagementPage
