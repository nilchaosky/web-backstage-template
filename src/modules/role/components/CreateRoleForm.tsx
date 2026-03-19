import { useState } from 'react'
import { Form, Input, Button, App, Space, theme } from 'antd'
import { trimAllSpaces } from '@/shared/lib/string'
import { useCreateRoleMutation } from '@/modules/role/mutations'

const { useApp } = App
const { useToken } = theme

interface CreateRoleFormProps {
  onClose?: () => void
  onSuccess?: () => void
}

function CreateRoleForm({ onClose, onSuccess }: CreateRoleFormProps) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const { message: messageApi } = useApp()
  const { token } = useToken()
  const createMutation = useCreateRoleMutation()

  const handleSubmit = async () => {
    try {
      await form.validateFields()
      setLoading(true)

      const values = form.getFieldsValue()
      await createMutation.mutateAsync({
        title: values.title,
        code: values.code.toUpperCase(),
      })

      messageApi.success('新增角色成功')
      form.resetFields()
      onSuccess?.()
      onClose?.()
    } catch (error) {
      if (error && typeof error === 'object' && 'errorFields' in error) {
        return
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: `${token.paddingMD}px 0` }}>
      <Form
        form={form}
        layout="vertical"
        onFinish={() => {
          void handleSubmit()
        }}
        requiredMark={false}
      >
        <Form.Item
          label="角色名称"
          name="title"
          normalize={trimAllSpaces}
          rules={[
            { required: true, message: '请输入角色名称' },
            { max: 20, message: '角色名称不能超过 20 个字符' },
          ]}
        >
          <Input placeholder="请输入角色名称" maxLength={20} />
        </Form.Item>

        <Form.Item
          label="角色编码"
          name="code"
          normalize={(value) => (value ? value.toUpperCase().replace(/[^A-Z_]/g, '') : '')}
          rules={[
            { required: true, message: '请输入角色编码' },
            { max: 20, message: '角色编码不能超过 20 个字符' },
            { pattern: /^[A-Z_]+$/, message: '角色编码仅支持大写字母和下划线' },
          ]}
        >
          <Input placeholder="请输入角色编码（大写字母和下划线）" maxLength={20} />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, marginTop: token.marginLG }}>
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            {onClose ? <Button onClick={onClose}>取消</Button> : null}
            <Button type="primary" htmlType="submit" loading={loading}>
              确定
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  )
}

export default CreateRoleForm
