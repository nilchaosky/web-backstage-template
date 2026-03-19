import { useCallback } from 'react'
import { App } from 'antd'
import { useQueryClient } from '@tanstack/react-query'
import type { ListQuery, ListResult } from '@/shared/types/list'
import type { GetRoleListPageRequest, Role } from '@/modules/role/contracts'
import DataTable from '@/shared/table/DataTable'
import { useDataTable } from '@/shared/table/hooks/useDataTable'
import { useRoleColumns } from '@/modules/role/columns'
import { useBatchDeleteRoleMutation } from '@/modules/role/mutations'
import { fetchRoleListPage } from '@/modules/role/queries'
import { roleSearchSchema } from '@/modules/role/schema'
import CreateRoleForm from '@/modules/role/components/CreateRoleForm'

interface SearchInput {
  title?: string
  code?: string
  status?: number
}

function RoleManagementPage() {
  const { message: messageApi } = App.useApp()
  const queryClient = useQueryClient()
  const batchDeleteMutation = useBatchDeleteRoleMutation()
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
      messageApi.warning('请选择要删除的角色')
      return
    }

    await batchDeleteMutation.mutateAsync({ ids: selectedRowKeys.map(String) })
    messageApi.success(`成功删除 ${selectedRowKeys.length} 个角色`)
    clearSelection()
    refresh()
  }, [batchDeleteMutation, selectedRowKeys, messageApi, clearSelection, refresh])

  const useColumnsHook = () => {
    return useRoleColumns({
      onRefresh: refresh,
      onRemoveFromSelection: removeFromSelection,
    })
  }

  const fetchData = async (query: ListQuery<SearchInput>): Promise<ListResult<Role>> => {
    const request: GetRoleListPageRequest = {
      current: query.current,
      size: query.size,
      input: query.input
        ? {
            title: query.input.title,
            code: query.input.code,
            status: query.input.status,
          }
        : undefined,
    }

    const data = await fetchRoleListPage(queryClient, request)
    return {
      records: data.records,
      total: data.total,
    }
  }

  return (
    <DataTable<Role, SearchInput>
      ref={dataTableRef}
      adapter="tanstack"
      searchSchema={roleSearchSchema}
      useColumnsHook={useColumnsHook}
      fetchData={fetchData}
      rowKey="id"
      createModalContent={(props) => <CreateRoleForm {...props} />}
      createModalProps={{
        title: '新增角色',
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

export default RoleManagementPage
