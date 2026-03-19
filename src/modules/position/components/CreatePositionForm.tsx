import { useState } from 'react'
import { App, Button, Form, Input, Space, theme } from 'antd'
import { trimAllSpaces } from '@/shared/lib/string'
import { useCreatePositionMutation } from '@/modules/position/mutations'

const { useApp } = App
const { useToken } = theme

interface CreatePositionFormProps {
  onClose?: () => void
  onSuccess?: () => void
}

function CreatePositionForm({ onClose, onSuccess }: CreatePositionFormProps) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const { message: messageApi } = useApp()
  const { token } = useToken()
  const createMutation = useCreatePositionMutation()

  const handleSubmit = async () => {
    try {
      await form.validateFields()
      setLoading(true)

      const values = form.getFieldsValue()
      await createMutation.mutateAsync({
        name: values.name,
        code: values.code.toUpperCase(),
        department_name: values.department_name,
      })

      messageApi.success('新增岗位成功')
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
          label="岗位名称"
          name="name"
          normalize={trimAllSpaces}
          rules={[
            { required: true, message: '请输入岗位名称' },
            { max: 30, message: '岗位名称不能超过 30 个字符' },
          ]}
        >
          <Input placeholder="请输入岗位名称" maxLength={30} />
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
          <Input placeholder="请输入岗位编码" maxLength={30} />
        </Form.Item>

        <Form.Item
          label="所属部门"
          name="department_name"
          normalize={trimAllSpaces}
          rules={[{ max: 30, message: '所属部门不能超过 30 个字符' }]}
        >
          <Input placeholder="请输入所属部门" maxLength={30} />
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

export default CreatePositionForm
