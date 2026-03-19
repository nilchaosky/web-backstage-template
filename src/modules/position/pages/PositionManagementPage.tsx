import { useCallback } from 'react'
import { App } from 'antd'
import { useQueryClient } from '@tanstack/react-query'
import type { ListQuery, ListResult } from '@/shared/types/list'
import type { GetPositionListPageRequest, Position } from '@/modules/position/contracts'
import DataTable from '@/shared/table/DataTable'
import { useDataTable } from '@/shared/table/hooks/useDataTable'
import { usePositionColumns } from '@/modules/position/columns'
import { useBatchDeletePositionMutation } from '@/modules/position/mutations'
import { fetchPositionListPage } from '@/modules/position/queries'
import { positionSearchSchema } from '@/modules/position/schema'
import CreatePositionForm from '@/modules/position/components/CreatePositionForm'

interface SearchInput {
  name?: string
  code?: string
  department_name?: string
  status?: number
}

function PositionManagementPage() {
  const { message: messageApi } = App.useApp()
  const queryClient = useQueryClient()
  const batchDeleteMutation = useBatchDeletePositionMutation()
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
      messageApi.warning('请选择要删除的岗位')
      return
    }

    await batchDeleteMutation.mutateAsync({ ids: selectedRowKeys.map(String) })
    messageApi.success(`成功删除 ${selectedRowKeys.length} 个岗位`)
    clearSelection()
    refresh()
  }, [batchDeleteMutation, clearSelection, messageApi, refresh, selectedRowKeys])

  const useColumnsHook = () => {
    return usePositionColumns({
      onRefresh: refresh,
      onRemoveFromSelection: removeFromSelection,
    })
  }

  const fetchData = async (query: ListQuery<SearchInput>): Promise<ListResult<Position>> => {
    const request: GetPositionListPageRequest = {
      current: query.current,
      size: query.size,
      input: query.input
        ? {
            name: query.input.name,
            code: query.input.code,
            department_name: query.input.department_name,
            status: query.input.status,
          }
        : undefined,
    }

    const data = await fetchPositionListPage(queryClient, request)
    return {
      records: data.records,
      total: data.total,
    }
  }

  return (
    <DataTable<Position, SearchInput>
      ref={dataTableRef}
      adapter="tanstack"
      searchSchema={positionSearchSchema}
      useColumnsHook={useColumnsHook}
      fetchData={fetchData}
      rowKey="id"
      createModalContent={(props) => <CreatePositionForm {...props} />}
      createModalProps={{
        title: '新增岗位',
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

export default PositionManagementPage
