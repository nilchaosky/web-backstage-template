import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Button, Modal, Form, Input, App, Space, theme } from 'antd'
import { trimAllSpaces } from '@/shared/lib/string'
import { fetchDepartmentDetail } from '@/modules/department/queries'
import { useUpdateDepartmentMutation } from '@/modules/department/mutations'

const { useApp } = App
const { useToken } = theme

interface UpdateDepartmentProps {
  id: string
  onRefresh?: () => void
}

function UpdateDepartment({ id, onRefresh }: UpdateDepartmentProps) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [fetching, setFetching] = useState(false)
  const { message: messageApi } = useApp()
  const { token } = useToken()
  const queryClient = useQueryClient()
  const updateMutation = useUpdateDepartmentMutation()

  const handleOpen = async () => {
    setOpen(true)
    setFetching(true)
    try {
      const department = await fetchDepartmentDetail(queryClient, id)
      if (department) {
        form.setFieldsValue({
          name: department.name,
          code: department.code,
          manager: department.manager,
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
        manager: values.manager,
      })

      messageApi.success('更新部门成功')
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
        title="编辑部门"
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
              label="部门名称"
              name="name"
              normalize={trimAllSpaces}
              rules={[
                { required: true, message: '请输入部门名称' },
                { max: 30, message: '部门名称不能超过 30 个字符' },
              ]}
            >
              <Input placeholder="请输入部门名称" maxLength={30} disabled={fetching} />
            </Form.Item>

            <Form.Item
              label="部门编码"
              name="code"
              normalize={(value) => (value ? value.toUpperCase().replace(/[^A-Z_]/g, '') : '')}
              rules={[
                { required: true, message: '请输入部门编码' },
                { max: 30, message: '部门编码不能超过 30 个字符' },
                { pattern: /^[A-Z_]+$/, message: '部门编码仅支持大写字母和下划线' },
              ]}
            >
              <Input placeholder="请输入部门编码" maxLength={30} disabled={fetching} />
            </Form.Item>

            <Form.Item
              label="负责人"
              name="manager"
              normalize={trimAllSpaces}
              rules={[{ max: 20, message: '负责人名称不能超过 20 个字符' }]}
            >
              <Input placeholder="请输入负责人姓名" maxLength={20} disabled={fetching} />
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

export default UpdateDepartment
