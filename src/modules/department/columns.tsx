import { Space, Tag } from 'antd'
import type { Department } from '@/modules/department/contracts'
import type { DataTableColumn } from '@/shared/table/DataTable'
import UpdateDepartment from './components/UpdateDepartment'
import DeleteDepartment from './components/DeleteDepartment'

interface UseDepartmentColumnsOptions {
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

export function useDepartmentColumns({
  onRefresh,
  onRemoveFromSelection,
}: UseDepartmentColumnsOptions) {
  const columns: DataTableColumn<Department>[] = [
    {
      title: '部门名称',
      dataIndex: 'name',
      key: 'name',
      width: 180,
      fixed: 'left',
    },
    {
      title: '部门编码',
      dataIndex: 'code',
      key: 'code',
      width: 160,
    },
    {
      title: '负责人',
      dataIndex: 'manager',
      key: 'manager',
      width: 160,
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
            <UpdateDepartment id={record.id} onRefresh={onRefresh} />
            <DeleteDepartment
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
