import { Suspense, useState } from 'react'
import { Card, Layout, Skeleton, Typography, theme } from 'antd'
import { Outlet } from '@tanstack/react-router'
import { APP_NAME } from '@/app/config/app-config'
import BreadcrumbNav from '@/app/layouts/components/BreadcrumbNav'
import HeaderActions from '@/app/layouts/components/HeaderActions'
import Sidebar from '@/app/layouts/components/Sidebar'

const { Header, Content } = Layout
const { Title } = Typography
const { useToken } = theme

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const { token } = useToken()

  return (
    <Layout style={{ minHeight: '100vh', background: 'var(--app-bg-layout)' }}>
      <Header
        style={{
          height: 'var(--app-header-height)',
          padding: 0,
          backgroundColor: 'var(--app-bg-header)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: 'var(--app-shadow)',
          borderBottom: '1px solid var(--app-border-color)',
        }}
      >
        <div
          style={{
            width: collapsed ? 80 : 200,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'width 0.2s',
            flexShrink: 0,
            borderRight: '1px solid var(--app-border-color)',
          }}
        >
          {!collapsed && (
            <Title level={4} style={{ margin: 0, color: 'var(--app-text-primary)' }}>
              {APP_NAME}
            </Title>
          )}
        </div>
        <HeaderActions />
      </Header>

      <Layout
        style={{
          height: 'calc(100vh - var(--app-header-height))',
          display: 'flex',
          flexDirection: 'row',
          overflow: 'hidden',
          background: 'var(--app-bg-layout)',
        }}
      >
        <Sidebar collapsed={collapsed} onCollapse={setCollapsed} />
        <Layout
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            overflow: 'hidden',
            background: 'transparent',
          }}
        >
          <BreadcrumbNav />
          <Content
            style={{
              flex: 1,
              padding: `${token.padding}px ${token.padding}px`,
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
              background: 'transparent',
            }}
          >
            <Card
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                background: 'var(--app-bg-surface)',
                borderColor: 'var(--app-border-color)',
                boxShadow: 'none',
              }}
            >
              <Suspense
                fallback={
                  <div
                    style={{
                      padding: token.paddingLG,
                    }}
                  >
                    <Skeleton active paragraph={{ rows: 8 }} />
                  </div>
                }
              >
                <Outlet />
              </Suspense>
            </Card>
          </Content>
        </Layout>
      </Layout>
    </Layout>
  )
}

export default AppLayout
