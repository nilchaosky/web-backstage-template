import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useLocation, useNavigate } from '@tanstack/react-router'
import { Layout, Menu, Tooltip } from 'antd'
import {
  ApartmentOutlined,
  DashboardOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SafetyOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons'
import type { MenuProps } from 'antd'
import { appMenuConfig, router } from '@/app/router'
import {
  createRouteMap,
  filterMenuByPermission,
  findInitialOpenKeys,
  getSelectedMenuKey,
} from '@/app/router/menu'
import { usePermission } from '@/core/permission'
import { useThemeStore } from '@/core/theme/theme-store'

const { Sider } = Layout

interface SidebarProps {
  collapsed: boolean
  onCollapse: (collapsed: boolean) => void
}

const iconMap: Record<string, ReactNode> = {
  DashboardOutlined: <DashboardOutlined />,
  SafetyOutlined: <SafetyOutlined />,
  UserOutlined: <UserOutlined />,
  TeamOutlined: <TeamOutlined />,
  ApartmentOutlined: <ApartmentOutlined />,
}

interface MenuConfig {
  key: string
  label: string
  icon?: string
  path: string
  permission?: string
  children?: MenuConfig[]
}

const preloadMenuRoute = (path: string) => {
  void router.preloadRoute({ to: path }).catch(() => undefined)
}

const toMenuItems = (items: MenuConfig[]): MenuProps['items'] => {
  return items.map((item) => {
    if (item.children && item.children.length > 0) {
      return {
        key: item.key,
        label: item.label,
        icon: item.icon ? iconMap[item.icon] : null,
        children: toMenuItems(item.children),
      }
    }

    return {
      key: item.key,
      label: (
        <span
          onFocus={() => preloadMenuRoute(item.path)}
          onMouseEnter={() => preloadMenuRoute(item.path)}
        >
          {item.label}
        </span>
      ),
      icon: item.icon ? iconMap[item.icon] : null,
    }
  })
}

function Sidebar({ collapsed, onCollapse }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { hasPermission } = usePermission()
  const mode = useThemeStore((state) => state.mode)

  const filteredMenuConfigs = useMemo(
    () => filterMenuByPermission(appMenuConfig as MenuConfig[], hasPermission),
    [hasPermission]
  )

  const menuItems = useMemo(() => toMenuItems(filteredMenuConfigs), [filteredMenuConfigs])
  const routeMap = useMemo(() => createRouteMap(filteredMenuConfigs), [filteredMenuConfigs])

  const [openKeys, setOpenKeys] = useState<string[]>(() =>
    findInitialOpenKeys(filteredMenuConfigs, location.pathname)
  )

  const derivedOpenKeys = useMemo(() => {
    const currentPathOpenKeys = findInitialOpenKeys(filteredMenuConfigs, location.pathname)
    return Array.from(new Set([...currentPathOpenKeys, ...openKeys]))
  }, [filteredMenuConfigs, location.pathname, openKeys])

  const selectedKey = useMemo(
    () => getSelectedMenuKey(routeMap, location.pathname),
    [location.pathname, routeMap]
  )

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      width={200}
      collapsedWidth={80}
      theme={mode === 'dark' ? 'dark' : 'light'}
      trigger={
        <Tooltip title={collapsed ? '展开导航' : '收起导航'} placement="right">
          <div
            style={{
              borderTop: '1px solid var(--app-border-color)',
              backgroundColor: 'var(--app-bg-sidebar)',
              color: 'var(--app-text-primary)',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              cursor: 'pointer',
              width: '100%',
              zIndex: 10,
            }}
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            {!collapsed && <span>收起</span>}
          </div>
        </Tooltip>
      }
      style={{
        position: 'relative',
        height: '100%',
        flexShrink: 0,
        overflow: 'hidden',
        background: 'var(--app-bg-sidebar)',
        borderRight: '1px solid var(--app-border-color)',
      }}
    >
      <div
        style={{
          height: '100%',
          overflow: 'auto',
          background: 'var(--app-bg-sidebar)',
        }}
      >
        <Menu
          mode="inline"
          selectedKeys={selectedKey ? [selectedKey] : []}
          openKeys={collapsed ? [] : derivedOpenKeys}
          onOpenChange={(keys) => setOpenKeys(keys as string[])}
          items={menuItems}
          onClick={({ key }) => {
            const route = routeMap[key]
            if (route) {
              preloadMenuRoute(route)
              void navigate({ to: route })
            }
          }}
          style={{
            height: '100%',
            borderRight: 'none',
            background: 'transparent',
          }}
        />
      </div>
    </Sider>
  )
}

export default Sidebar
