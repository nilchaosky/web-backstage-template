import { lazy } from 'react'
import type { RouteManifestItem } from './types'

const AuthLayout = lazy(() => import('@/app/layouts/AuthLayout'))
const AppLayout = lazy(() => import('@/app/layouts/AppLayout'))
const LoginPage = lazy(() => import('@/modules/auth/pages/LoginPage'))
const DashboardPage = lazy(() => import('@/modules/dashboard/pages/DashboardPage'))
const RolePage = lazy(() => import('@/modules/role/pages/RoleManagementPage'))
const UserPage = lazy(() => import('@/modules/user/pages/UserManagementPage'))
const DepartmentPage = lazy(() => import('@/modules/department/pages/DepartmentManagementPage'))
const PositionPage = lazy(() => import('@/modules/position/pages/PositionManagementPage'))
const ForbiddenPage = lazy(() => import('@/app/screens/errors/ForbiddenPage'))
const NotFoundPage = lazy(() => import('@/app/screens/errors/NotFoundPage'))

export const routeManifest: RouteManifestItem[] = [
  {
    path: '/login',
    component: AuthLayout,
    meta: {
      title: '登录',
      auth: false,
    },
    children: [
      {
        index: true,
        component: LoginPage,
        meta: {
          title: '登录',
          auth: false,
        },
      },
    ],
  },
  {
    path: '/',
    component: AppLayout,
    meta: {
      title: '首页',
      auth: true,
    },
    children: [
      {
        index: true,
        redirectTo: '/dashboard',
      },
      {
        path: 'dashboard',
        component: DashboardPage,
        meta: {
          title: '仪表盘',
          breadcrumb: '仪表盘',
          auth: true,
          menu: {
            key: 'dashboard',
            label: '仪表盘',
            icon: 'DashboardOutlined',
          },
        },
      },
      {
        path: 'permission',
        meta: {
          title: '权限管理',
          auth: true,
          menu: {
            key: 'permission',
            label: '权限管理',
            icon: 'SafetyOutlined',
          },
        },
        children: [
          {
            path: 'role',
            component: RolePage,
            meta: {
              title: '角色管理',
              breadcrumb: ['权限管理', '角色管理'],
              auth: true,
              permission: 'permission.role',
              menu: {
                key: 'permission.role',
                label: '角色管理',
                icon: 'TeamOutlined',
                parentKey: 'permission',
              },
            },
          },
          {
            path: 'user',
            component: UserPage,
            meta: {
              title: '用户管理',
              breadcrumb: ['权限管理', '用户管理'],
              auth: true,
              permission: 'permission.user',
              menu: {
                key: 'permission.user',
                label: '用户管理',
                icon: 'UserOutlined',
                parentKey: 'permission',
              },
            },
          },
        ],
      },
      {
        path: 'organization',
        meta: {
          title: '组织管理',
          auth: true,
          menu: {
            key: 'organization',
            label: '组织管理',
            icon: 'ApartmentOutlined',
          },
        },
        children: [
          {
            path: 'department',
            component: DepartmentPage,
            meta: {
              title: '部门管理',
              breadcrumb: ['组织管理', '部门管理'],
              auth: true,
              permission: 'organization.department',
              menu: {
                key: 'organization.department',
                label: '部门管理',
                icon: 'ApartmentOutlined',
                parentKey: 'organization',
              },
            },
          },
          {
            path: 'position',
            component: PositionPage,
            meta: {
              title: '岗位管理',
              breadcrumb: ['组织管理', '岗位管理'],
              auth: true,
              permission: 'organization.position',
              menu: {
                key: 'organization.position',
                label: '岗位管理',
                icon: 'ApartmentOutlined',
                parentKey: 'organization',
              },
            },
          },
        ],
      },
    ],
  },
  {
    path: '/403',
    component: ForbiddenPage,
    meta: {
      title: '无权限',
      auth: true,
    },
  },
  {
    path: '*',
    component: NotFoundPage,
    meta: {
      title: '页面不存在',
      auth: false,
    },
  },
]
