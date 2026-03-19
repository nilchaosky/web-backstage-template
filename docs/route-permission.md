# 路由与权限约定

## 总原则

模板使用 `routeManifest` 作为单一配置源，统一派生：

- 路由树
- 菜单
- 页面标题
- 面包屑
- auth 守卫
- permission 守卫

也就是说，新增页面时优先改 Manifest，不再双维护菜单配置和路由配置。

## 路由分层

- `auth`：登录等认证相关页面
- `app`：登录后访问的后台页面
- `errors`：403 / 404 等应用级错误页

## 鉴权规则

统一由 TanStack Router `beforeLoad` 处理：

- 未登录访问受保护路由：跳转 `/login?redirect=当前路径`
- 已登录但没有权限：跳转 `/403`
- 页面层不再自己处理登录跳转

## 权限规则

同一套 permission key 需要同时服务于：

- 路由访问权限
- 菜单展示权限
- 按钮展示权限
- 业务动作权限

推荐格式：

- `permission.user`
- `permission.role`
- `organization.department`
- `organization.position`

## 组件层权限

推荐统一走：

- `PermissionGate`
- `usePermission`

不要自己散落地写字符串判断或用户名特判。
