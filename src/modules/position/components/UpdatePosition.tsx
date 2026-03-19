import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { App, Button, Form, Input, Modal, Space, theme } from 'antd'
import { trimAllSpaces } from '@/shared/lib/string'
import { fetchPositionDetail } from '@/modules/position/queries'
import { useUpdatePositionMutation } from '@/modules/position/mutations'

const { useApp } = App
const { useToken } = theme

interface UpdatePositionProps {
  id: string
  onRefresh?: () => void
}

function UpdatePosition({ id, onRefresh }: UpdatePositionProps) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [fetching, setFetching] = useState(false)
  const { message: messageApi } = useApp()
  const { token } = useToken()
  const queryClient = useQueryClient()
  const updateMutation = useUpdatePositionMutation()

  const handleOpen = async () => {
    setOpen(true)
    setFetching(true)
    try {
      const position = await fetchPositionDetail(queryClient, id)
      if (position) {
        form.setFieldsValue({
          name: position.name,
          code: position.code,
          department_name: position.department_name,
        })
      }
    } catch {
      // Keep the modal open so the request-layer feedback remains visible.
    } finally {
      setFetching(false)
    }
  }

  const handleClose = () => {
    setOpen(false)
    form.resetFields()
  }

  const handleSubmit = async () => {
    try {
      await form.validateFields()
      setLoading(true)

      const values = form.getFieldsValue()
      await updateMutation.mutateAsync({
        id,
        name: values.name,
        code: values.code.toUpperCase(),
        department_name: values.department_name,
      })

      messageApi.success('更新岗位成功')
      form.resetFields()
      onRefresh?.()
      handleClose()
    } catch (error) {
      if (error && typeof error === 'object' && 'errorFields' in error) {
        return
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button
        type="link"
        onClick={() => {
          void handleOpen()
        }}
      >
        编辑
      </Button>
      <Modal
        title="编辑岗位"
        open={open}
        onCancel={handleClose}
        onOk={() => {
          void handleSubmit()
        }}
        confirmLoading={loading}
        width={600}
        centered
      >
        <div style={{ padding: `${token.paddingMD}px 0` }}>
          <Form form={form} layout="vertical" requiredMark={false}>
            <Form.Item
              label="岗位名称"
              name="name"
              normalize={trimAllSpaces}
              rules={[
                { required: true, message: '请输入岗位名称' },
                { max: 30, message: '岗位名称不能超过 30 个字符' },
              ]}
            >
              <Input placeholder="请输入岗位名称" maxLength={30} disabled={fetching} />
            </Form.Item>

            <Form.Item
              label="岗位编码"
              name="code"
              normalize={(value) => (value ? value.toUpperCase().replace(/[^A-Z_]/g, '') : '')}
              rules={[
                { required: true, message: '请输入岗位编码' },
                { max: 30, message: '岗位编码不能超过 30 个字符' },
                { pattern: /^[A-Z_]+$/, message: '岗位编码仅支持大写字母和下划线' },
              ]}
            >
              <Input placeholder="请输入岗位编码" maxLength={30} disabled={fetching} />
            </Form.Item>

            <Form.Item
              label="所属部门"
              name="department_name"
              normalize={trimAllSpaces}
              rules={[{ max: 30, message: '所属部门不能超过 30 个字符' }]}
            >
              <Input placeholder="请输入所属部门" maxLength={30} disabled={fetching} />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0, marginTop: token.marginLG }}>
              <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button onClick={handleClose}>取消</Button>
                <Button type="primary" onClick={() => void handleSubmit()} loading={loading}>
                  确定
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </>
  )
}

export default UpdatePosition
