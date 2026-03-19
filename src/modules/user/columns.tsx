import { useMemo } from 'react'
import { Space, Tag } from 'antd'
import type { DataTableColumn } from '@/shared/table/DataTable'
import type { User } from '@/modules/user/contracts'
import DeleteUser from './components/DeleteUser'
import UpdateUser from './components/UpdateUser'

interface UseUserColumnsParams {
  onRefresh?: () => void
  onRemoveFromSelection?: (id: string) => void
}

export const useUserColumns = ({ onRefresh, onRemoveFromSelection }: UseUserColumnsParams) => {
  const columns = useMemo<DataTableColumn<User>[]>(
    () => [
      {
        title: '序号',
        key: 'index',
        align: 'center',
        width: 80,
        render: (_value, _record, index) => index + 1,
      },
      {
        title: '用户名',
        dataIndex: 'username',
        key: 'username',
        align: 'center',
        width: 150,
      },
      {
        title: '手机号',
        dataIndex: 'phone',
        key: 'phone',
        align: 'center',
        width: 130,
      },
      {
        title: '角色编码',
        dataIndex: 'role_code',
        key: 'role_code',
        align: 'center',
        width: 120,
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
        width: 150,
        fixed: 'right',
        render: (_value, record) => (
          <Space size="small">
            <UpdateUser id={record.id} username={record.username} onRefresh={onRefresh} />
            <DeleteUser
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
