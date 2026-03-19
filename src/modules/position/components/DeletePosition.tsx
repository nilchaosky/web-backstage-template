import { useState } from 'react'
import { App, Button, Popconfirm } from 'antd'
import { useDeletePositionMutation } from '@/modules/position/mutations'

const { useApp } = App

interface DeletePositionProps {
  id: string
  onRefresh?: () => void
  onRemoveFromSelection?: (id: string) => void
}

function DeletePosition({ id, onRefresh, onRemoveFromSelection }: DeletePositionProps) {
  const [loading, setLoading] = useState(false)
  const { message: messageApi } = useApp()
  const deleteMutation = useDeletePositionMutation()

  const handleConfirm = async () => {
    try {
      setLoading(true)
      await deleteMutation.mutateAsync(id)
      messageApi.success('删除成功')
      onRemoveFromSelection?.(id)
      onRefresh?.()
    } catch {
      // 删除失败提示由 mutation 层统一处理。
    } finally {
      setLoading(false)
    }
  }

  return (
    <Popconfirm
      title="确认删除"
      description="删除后将无法恢复，确定继续吗？"
      onConfirm={() => {
        void handleConfirm()
      }}
      okText="确定"
      cancelText="取消"
      okType="danger"
      okButtonProps={{ loading }}
    >
      <Button type="link" danger>
        删除
      </Button>
    </Popconfirm>
  )
}

export default DeletePosition
