import { useState, useCallback, useRef, forwardRef, useImperativeHandle, useMemo } from 'react'
import type { Key, Ref, ReactElement, ComponentType } from 'react'
import { Modal, App, Button, Space, Tooltip } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import type { ListQuery } from '@/shared/types/list'
import './index.css'
import type { DataTableProps, DataTableRef, DataTableRowSelection } from './types'
import { BatchDeleteButton } from './BatchDeleteButton'
import { resolveTableAdapter } from './adapters'
import type { AdapterRequestFunction, DataTableAdapterRef } from './adapters'
import { toListQuery } from './utils'

export type {
  DataTableColumn,
  DataTableProps,
  DataTableRef,
  DataTableRowSelection,
  SearchSchema,
} from './types'

function DataTableInner<T, S = unknown>(
  {
    adapter,
    searchSchema,
    useColumnsHook,
    fetchData,
    rowKey,
    createModalContent,
    createModalProps,
    pagination: customPagination = {},
    rowSelection: rowSelectionProp,
    selectedRowKeys: controlledSelectedRowKeys,
    onSelectionChange,
    batchActions,
    showBatchDelete,
    onBatchDelete,
  }: DataTableProps<T, S>,
  ref: Ref<DataTableRef>
) {
  const { message: messageApi } = App.useApp()
  const [modalOpen, setModalOpen] = useState(false)
  const [internalSelectedRowKeys, setInternalSelectedRowKeys] = useState<Key[]>([])
  const tableRef = useRef<DataTableAdapterRef | null>(null)

  const isControlled = controlledSelectedRowKeys !== undefined
  const selectedRowKeys = isControlled ? controlledSelectedRowKeys : internalSelectedRowKeys

  const handleSelectionChange = useCallback(
    (keys: Key[]) => {
      if (!isControlled) {
        setInternalSelectedRowKeys(keys)
      }
      onSelectionChange?.(keys)
    },
    [isControlled, onSelectionChange]
  )

  const resolvedRowSelection = useMemo<DataTableRowSelection<T> | undefined>(() => {
    if (rowSelectionProp === undefined || rowSelectionProp === false) {
      return undefined
    }

    if (rowSelectionProp === true) {
      return {
        selectedRowKeys,
        onChange: handleSelectionChange,
      }
    }

    const customOnChange = rowSelectionProp.onChange
    return {
      ...rowSelectionProp,
      selectedRowKeys: rowSelectionProp.selectedRowKeys ?? selectedRowKeys,
      onChange: (
        keys: Key[],
        rows: T[],
        info: { type: 'manual' | 'single' | 'all' | 'none' | 'invert' | 'multiple' }
      ) => {
        handleSelectionChange(keys)
        customOnChange?.(keys, rows, info)
      },
    }
  }, [handleSelectionChange, rowSelectionProp, selectedRowKeys])

  useImperativeHandle(
    ref,
    () => ({
      refresh: () => {
        void tableRef.current?.refresh()
      },
    }),
    []
  )

  const { columns } = useColumnsHook()

  const request: AdapterRequestFunction<T> = useCallback(
    async (params) => {
      try {
        const query: ListQuery<S> = toListQuery<S>(params)
        const result = await fetchData(query)

        return {
          data: result.records,
          total: result.total,
          success: true,
        }
      } catch {
        return {
          data: [],
          total: 0,
          success: false,
        }
      }
    },
    [fetchData]
  )

  const toolbarRender = (
    <Tooltip title="新增数据">
      <Button
        icon={<PlusOutlined style={{ fontSize: 18, width: 18, height: 18 }} />}
        type="text"
        className="toolbar-btn"
        onClick={() => {
          if (createModalContent) {
            setModalOpen(true)
            return
          }

          messageApi.info('当前模块暂未提供新建能力。')
        }}
      />
    </Tooltip>
  )

  const handleBatchDelete = useCallback(async () => {
    if (!onBatchDelete) {
      return
    }

    try {
      await onBatchDelete(selectedRowKeys)
      handleSelectionChange([])
      void tableRef.current?.refresh()
    } catch {
      // 全局反馈与错误归一化由 mutation 层处理。
    }
  }, [handleSelectionChange, onBatchDelete, selectedRowKeys])

  const batchDeleteButton = useMemo(() => {
    if (!showBatchDelete || selectedRowKeys.length === 0) {
      return null
    }

    return (
      <BatchDeleteButton selectedCount={selectedRowKeys.length} onConfirm={handleBatchDelete} />
    )
  }, [handleBatchDelete, selectedRowKeys.length, showBatchDelete])

  const hasBatchActions = (batchActions?.length ?? 0) > 0 || batchDeleteButton !== null
  const showBatchActions = hasBatchActions && selectedRowKeys.length > 0
  const tableTitle = useMemo(() => {
    if (!showBatchActions) {
      return undefined
    }

    return (
      <div className="data-table-batch-bar">
        <span className="data-table-batch-text">已选择 {selectedRowKeys.length} 项</span>
        <Space size="small">
          {batchDeleteButton}
          {batchActions}
        </Space>
      </div>
    )
  }, [batchActions, batchDeleteButton, selectedRowKeys.length, showBatchActions])

  const AdapterComponent = resolveTableAdapter(adapter)

  return (
    <div>
      <AdapterComponent
        ref={tableRef}
        request={request}
        columns={columns}
        rowKey={rowKey}
        rowSelection={resolvedRowSelection}
        title={tableTitle}
        pagination={{
          pageSize: customPagination.defaultPageSize ?? 10,
          showSizeChanger: customPagination.showSizeChanger !== false,
          showQuickJumper: customPagination.showQuickJumper !== false,
          showTotal: customPagination.showTotal ?? ((total: number) => `共 ${total} 条`),
        }}
        searchSchema={searchSchema}
        toolbarRender={toolbarRender}
      />
      {createModalContent && (
        <Modal
          open={modalOpen}
          onCancel={() => setModalOpen(false)}
          footer={null}
          width={600}
          destroyOnHidden
          {...(createModalProps ?? {})}
        >
          {typeof createModalContent === 'function'
            ? createModalContent({
                onClose: () => setModalOpen(false),
                onSuccess: () => {
                  setModalOpen(false)
                  void tableRef.current?.refresh()
                },
              })
            : createModalContent}
        </Modal>
      )}
    </div>
  )
}

const DataTable = forwardRef(DataTableInner) as <T, S = unknown>(
  props: DataTableProps<T, S> & { ref?: Ref<DataTableRef> }
) => ReactElement

if (typeof DataTable !== 'undefined' && 'displayName' in DataTable) {
  ;(DataTable as ComponentType & { displayName?: string }).displayName = 'DataTable'
}

export default DataTable
