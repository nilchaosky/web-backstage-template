import { useState } from 'react'
import { Form, Input, Button, App, Space, theme } from 'antd'
import { trimAllSpaces } from '@/shared/lib/string'
import { useCreateDepartmentMutation } from '@/modules/department/mutations'

const { useApp } = App
const { useToken } = theme

interface CreateDepartmentFormProps {
  onClose?: () => void
  onSuccess?: () => void
}

function CreateDepartmentForm({ onClose, onSuccess }: CreateDepartmentFormProps) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const { message: messageApi } = useApp()
  const { token } = useToken()
  const createMutation = useCreateDepartmentMutation()

  const handleSubmit = async () => {
    try {
      await form.validateFields()
      setLoading(true)

      const values = form.getFieldsValue()
      await createMutation.mutateAsync({
        name: values.name,
        code: values.code.toUpperCase(),
        manager: values.manager,
      })

      messageApi.success('新增部门成功')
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
          label="部门名称"
          name="name"
          normalize={trimAllSpaces}
          rules={[
            { required: true, message: '请输入部门名称' },
            { max: 30, message: '部门名称不能超过 30 个字符' },
          ]}
        >
          <Input placeholder="请输入部门名称" maxLength={30} />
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
          <Input placeholder="请输入部门编码" maxLength={30} />
        </Form.Item>

        <Form.Item
          label="负责人"
          name="manager"
          normalize={trimAllSpaces}
          rules={[{ max: 20, message: '负责人名称不能超过 20 个字符' }]}
        >
          <Input placeholder="请输入负责人姓名" maxLength={20} />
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

export default CreateDepartmentForm
