import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { App, Avatar, Button, Dropdown, Space, Typography, theme } from 'antd'
import {
  BellOutlined,
  BgColorsOutlined,
  LockOutlined,
  LogoutOutlined,
  MoonOutlined,
  SunOutlined,
  UserOutlined,
} from '@ant-design/icons'
import type { MenuProps } from 'antd'
import { performLogout } from '@/core/auth/session-manager'
import { useUserStore } from '@/core/auth/user-store'
import { useThemeStore } from '@/core/theme/theme-store'
import { logout } from '@/modules/auth/api'
import ChangePasswordDialog from '@/modules/auth/components/ChangePasswordDialog'
import ThemeSettings from '@/shared/ui/ThemeSettings'

const { Text } = Typography
const { useToken } = theme

function HeaderActions() {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const { token } = useToken()
  const mode = useThemeStore((state) => state.mode)
  const toggleTheme = useThemeStore((state) => state.toggleTheme)
  const userInfo = useUserStore((state) => state.userInfo)
  const [changePasswordOpen, setChangePasswordOpen] = useState(false)
  const [themeSettingsOpen, setThemeSettingsOpen] = useState(false)

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'changePassword',
      icon: <LockOutlined />,
      label: '修改密码',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ]

  const handleUserMenuClick = async ({ key }: { key: string }) => {
    if (key === 'logout') {
      try {
        await logout()
        performLogout({ invokeHandler: false })
        message.success('已退出登录')
      } catch {
        performLogout({ invokeHandler: false })
      }

      await navigate({ to: '/login', replace: true })
      return
    }

    if (key === 'changePassword') {
      setChangePasswordOpen(true)
    }
  }

  return (
    <>
      <Space size="middle" style={{ paddingRight: token.paddingLG }}>
        <Button
          type="text"
          icon={mode === 'light' ? <MoonOutlined /> : <SunOutlined />}
          onClick={toggleTheme}
          title={mode === 'light' ? '快速切换到深色模式' : '快速切换到浅色模式'}
        />
        <Button
          type="text"
          icon={<BgColorsOutlined />}
          onClick={() => setThemeSettingsOpen(true)}
          title="打开主题设置"
        />
        <Button type="text" icon={<BellOutlined />} />
        <Dropdown
          menu={{
            items: userMenuItems,
            onClick: (event) => {
              void handleUserMenuClick(event)
            },
          }}
          placement="bottomRight"
        >
          <Space style={{ cursor: 'pointer' }}>
            <Avatar icon={<UserOutlined />} />
            <Text strong style={{ fontSize: token.fontSizeLG, color: 'var(--app-text-primary)' }}>
              {userInfo?.username ?? '用户'}
            </Text>
          </Space>
        </Dropdown>
      </Space>
      <ThemeSettings open={themeSettingsOpen} onClose={() => setThemeSettingsOpen(false)} />
      <ChangePasswordDialog
        open={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />
    </>
  )
}

export default HeaderActions
