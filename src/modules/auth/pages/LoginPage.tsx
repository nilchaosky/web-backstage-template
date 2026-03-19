import { useMemo, useState } from 'react'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { Button, Card, Form, Input, Typography, message, theme } from 'antd'
import { LockOutlined, UserOutlined } from '@ant-design/icons'
import loginBg from '@/assets/login.jpg'
import { APP_NAME } from '@/app/config/app-config'
import { useSessionStore } from '@/core/auth/session-store'
import { useUserStore } from '@/core/auth/user-store'
import { login } from '@/modules/auth/api'
import { submitLoginFlow } from '@/modules/auth/login-flow'
import { trimAllSpaces } from '@/shared/lib/string'

const { Title, Paragraph } = Typography
const { useToken } = theme

interface LoginForm {
  username: string
  password: string
}

function LoginPage() {
  const [form] = Form.useForm<LoginForm>()
  const [loading, setLoading] = useState(false)
  const { token } = useToken()
  const navigate = useNavigate()
  const searchStr = useRouterState({ select: (state) => state.location.searchStr })
  const searchParams = useMemo(() => new URLSearchParams(searchStr), [searchStr])
  const setToken = useSessionStore((state) => state.setToken)
  const setId = useUserStore((state) => state.setId)

  const handleSubmit = async (values: LoginForm) => {
    try {
      setLoading(true)
      await submitLoginFlow({
        values,
        redirect: searchParams.get('redirect'),
        deps: {
          authenticate: login,
          setToken,
          setId,
          notifySuccess: (content) => {
            message.success(content)
          },
          navigate: async (to, options) => {
            await navigate({ to, replace: options?.replace })
          },
        },
      })
    } catch {
      // Global request layer already handles feedback.
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: token.paddingXL,
        backgroundImage: `url(${loginBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(135deg, var(--app-bg-overlay), transparent 65%)',
        }}
      />
      <Card
        style={{
          width: '100%',
          maxWidth: 440,
          borderRadius: token.borderRadiusLG,
          boxShadow: 'var(--app-shadow)',
          border: '1px solid var(--app-border-color)',
          position: 'relative',
          zIndex: 1,
          background: 'color-mix(in srgb, var(--app-bg-surface) 82%, transparent)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
      >
        <div style={{ padding: token.paddingXL * 2 }}>
          <div style={{ textAlign: 'center', marginBottom: token.marginXXL }}>
            <Title
              level={2}
              style={{
                marginBottom: token.marginXS,
                fontSize: 24,
                fontWeight: 600,
                color: 'var(--app-text-primary)',
              }}
            >
              {APP_NAME}
            </Title>
            <Paragraph style={{ marginBottom: 0, color: 'var(--app-text-secondary)' }}>
              使用统一模板能力，快速搭建后台系统。
            </Paragraph>
          </div>

          <Form
            form={form}
            name="login"
            onFinish={handleSubmit}
            autoComplete="on"
            size="large"
            layout="vertical"
            validateTrigger="onBlur"
            requiredMark={false}
          >
            <Form.Item
              name="username"
              normalize={trimAllSpaces}
              rules={[
                { required: true, message: '请输入用户名' },
                { min: 3, message: '用户名至少 3 个字符' },
                { max: 20, message: '用户名最多 20 个字符' },
                { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名仅支持字母、数字和下划线' },
              ]}
              style={{ marginBottom: token.marginLG }}
            >
              <Input
                prefix={<UserOutlined style={{ color: token.colorTextSecondary }} />}
                placeholder="账号 / 手机号"
                autoComplete="username"
                allowClear
                style={{
                  height: 48,
                  borderRadius: token.borderRadiusLG,
                  fontSize: token.fontSizeLG,
                }}
                onPressEnter={() => form.submit()}
              />
            </Form.Item>

            <Form.Item
              name="password"
              normalize={trimAllSpaces}
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少 6 个字符' },
                { max: 20, message: '密码最多 20 个字符' },
              ]}
              style={{ marginBottom: token.marginXXL }}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: token.colorTextSecondary }} />}
                placeholder="请输入密码"
                autoComplete="current-password"
                allowClear
                style={{
                  height: 48,
                  borderRadius: token.borderRadiusLG,
                  fontSize: token.fontSizeLG,
                }}
                onPressEnter={() => form.submit()}
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0 }}>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                size="large"
                style={{
                  height: 48,
                  fontSize: token.fontSizeLG,
                  fontWeight: 500,
                  borderRadius: token.borderRadiusLG,
                  background:
                    'linear-gradient(135deg, var(--app-primary) 0%, var(--app-primary-hover) 100%)',
                  border: 'none',
                  boxShadow: 'var(--app-shadow)',
                }}
              >
                {loading ? '登录中...' : '登录'}
              </Button>
            </Form.Item>
          </Form>
        </div>
      </Card>
    </div>
  )
}

export default LoginPage
