import { useCallback } from 'react'
import { App } from 'antd'
import { useQueryClient } from '@tanstack/react-query'
import type { ListQuery, ListResult } from '@/shared/types/list'
import type { Department, GetDepartmentListPageRequest } from '@/modules/department/contracts'
import DataTable from '@/shared/table/DataTable'
import { useDataTable } from '@/shared/table/hooks/useDataTable'
import { useDepartmentColumns } from '@/modules/department/columns'
import { useBatchDeleteDepartmentMutation } from '@/modules/department/mutations'
import { fetchDepartmentListPage } from '@/modules/department/queries'
import { departmentSearchSchema } from '@/modules/department/schema'
import CreateDepartmentForm from '@/modules/department/components/CreateDepartmentForm'

interface SearchInput {
  name?: string
  code?: string
  status?: number
}

function DepartmentManagementPage() {
  const { message: messageApi } = App.useApp()
  const queryClient = useQueryClient()
  const batchDeleteMutation = useBatchDeleteDepartmentMutation()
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
      messageApi.warning('请选择要删除的部门')
      return
    }

    await batchDeleteMutation.mutateAsync({ ids: selectedRowKeys.map(String) })
    messageApi.success(`成功删除 ${selectedRowKeys.length} 个部门`)
    clearSelection()
    refresh()
  }, [batchDeleteMutation, clearSelection, messageApi, refresh, selectedRowKeys])

  const useColumnsHook = () => {
    return useDepartmentColumns({
      onRefresh: refresh,
      onRemoveFromSelection: removeFromSelection,
    })
  }

  const fetchData = async (query: ListQuery<SearchInput>): Promise<ListResult<Department>> => {
    const request: GetDepartmentListPageRequest = {
      current: query.current,
      size: query.size,
      input: query.input
        ? {
            name: query.input.name,
            code: query.input.code,
            status: query.input.status,
          }
        : undefined,
    }

    const data = await fetchDepartmentListPage(queryClient, request)
    return {
      records: data.records,
      total: data.total,
    }
  }

  return (
    <DataTable<Department, SearchInput>
      ref={dataTableRef}
      adapter="tanstack"
      searchSchema={departmentSearchSchema}
      useColumnsHook={useColumnsHook}
      fetchData={fetchData}
      rowKey="id"
      createModalContent={(props) => <CreateDepartmentForm {...props} />}
      createModalProps={{
        title: '新增部门',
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

export default DepartmentManagementPage
