import { useMemo } from 'react'
import { Space, Tag } from 'antd'
import type { DataTableColumn } from '@/shared/table/DataTable'
import type { Role } from '@/modules/role/contracts'
import DeleteRole from './components/DeleteRole'

interface UseRoleColumnsParams {
  onRefresh?: () => void
  onRemoveFromSelection?: (id: string) => void
}

export const useRoleColumns = ({ onRefresh, onRemoveFromSelection }: UseRoleColumnsParams) => {
  const columns = useMemo<DataTableColumn<Role>[]>(
    () => [
      {
        title: '序号',
        key: 'index',
        align: 'center',
        width: 80,
        render: (_value, _record, index) => index + 1,
      },
      {
        title: '角色名称',
        dataIndex: 'title',
        key: 'title',
        align: 'center',
        width: 150,
      },
      {
        title: '角色编码',
        dataIndex: 'code',
        key: 'code',
        align: 'center',
        width: 150,
      },
      {
        title: '状态',
        dataIndex: 'status',
        key: 'status',
        align: 'center',
        width: 100,
        render: (value) => {
          const status = typeof value === 'number' ? value : 0
          return (
            <Tag color={status === 1 ? 'success' : 'default'}>{status === 1 ? '启用' : '停用'}</Tag>
          )
        },
      },
      {
        title: '创建时间',
        dataIndex: 'created_at',
        key: 'created_at',
        align: 'center',
        width: 180,
      },
      {
        title: '操作',
        key: 'action',
        align: 'center',
        width: 100,
        fixed: 'right',
        render: (_value, record) => (
          <Space size="small">
            <DeleteRole
              id={record.id}
              onRefresh={onRefresh}
              onRemoveFromSelection={onRemoveFromSelection}
            />
          </Space>
        ),
      },
    ],
    [onRefresh, onRemoveFromSelection]
  )

  return { columns }
}
