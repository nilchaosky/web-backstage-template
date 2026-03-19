import { Space, Tag } from 'antd'
import type { Position } from '@/modules/position/contracts'
import type { DataTableColumn } from '@/shared/table/DataTable'
import UpdatePosition from './components/UpdatePosition'
import DeletePosition from './components/DeletePosition'

interface UsePositionColumnsOptions {
  onRefresh: () => void
  onRemoveFromSelection: (id: string) => void
}

const DEFAULT_STATUS = { color: 'default', text: '停用' } as const
const statusLabelMap = {
  1: { color: 'success', text: '启用' },
  0: DEFAULT_STATUS,
} as const

const renderTextValue = (value: unknown) => {
  if (typeof value === 'string' && value.length > 0) {
    return value
  }

  return '-'
}

export function usePositionColumns({
  onRefresh,
  onRemoveFromSelection,
}: UsePositionColumnsOptions) {
  const columns: DataTableColumn<Position>[] = [
    {
      title: '岗位名称',
      dataIndex: 'name',
      key: 'name',
      width: 180,
      fixed: 'left',
    },
    {
      title: '岗位编码',
      dataIndex: 'code',
      key: 'code',
      width: 160,
    },
    {
      title: '所属部门',
      dataIndex: 'department_name',
      key: 'department_name',
      width: 180,
      render: renderTextValue,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      align: 'center',
      render: (value) => {
        const status = typeof value === 'number' ? value : 0
        const current = status === 1 ? statusLabelMap[1] : DEFAULT_STATUS
        return <Tag color={current.color}>{current.text}</Tag>
      },
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 200,
      render: renderTextValue,
    },
    {
      title: '操作',
      key: 'actions',
      width: 160,
      fixed: 'right',
      render: (_, record) => {
        return (
          <Space size="small">
            <UpdatePosition id={record.id} onRefresh={onRefresh} />
            <DeletePosition
              id={record.id}
              onRefresh={onRefresh}
              onRemoveFromSelection={onRemoveFromSelection}
            />
          </Space>
        )
      },
    },
  ]

  return { columns }
}
