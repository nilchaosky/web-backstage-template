# Web Backstage Template

面向后台管理系统的前端模板。它的目标不是提供一组零散页面，而是提供一套可以直接复制到新项目里的后台底座：路由、鉴权、权限、请求、主题、列表页标准件、工程门禁和模块样板都在仓库内收口。

## 快速判断这个仓库是什么

如果你只想先判断它适不适合做后台模板，看这 4 句就够：

- 它是一个已经完成纯净收敛的后台模板，不再保留旧目录兼容层
- 它固定采用 `app / core / modules / shared` 四层分层
- 它固定采用 `Ant Design + TanStack Router + TanStack Query + TanStack Table + Zustand`
- 它已经能稳定通过 `typecheck / lint / test / build`

## 技术栈

- React 18 + Vite + TypeScript
- Ant Design
- TanStack Router
- TanStack Query
- TanStack Table
- Zustand
- Vitest + ESLint + Prettier + Husky + lint-staged + commitlint

## 目录分层

- `src/app`：应用入口、Provider、Router、Layout、错误页
- `src/core`：auth、http、permission、theme、runtime 等基础能力
- `src/modules`：按业务域组织的模块能力
- `src/shared`：跨模块共享的标准表格、基础 UI、工具、通用类型

## 阅读顺序

如果你希望先理解全局，再抠细节，建议按这个顺序阅读：

1. [文档总览](/E:/Wendellinus/projects/personal/web-backstage-template/docs/README.md)
2. [从 0 到 1 搭建指南](/E:/Wendellinus/projects/personal/web-backstage-template/docs/0-to-1-admin-template.md)
3. [模板边界说明](/E:/Wendellinus/projects/personal/web-backstage-template/docs/template-charter.md)
4. [新增模块指南](/E:/Wendellinus/projects/personal/web-backstage-template/docs/module-guide.md)
5. [路由与权限约定](/E:/Wendellinus/projects/personal/web-backstage-template/docs/route-permission.md)
6. [主题与表格约定](/E:/Wendellinus/projects/personal/web-backstage-template/docs/theme-table.md)

## 快速开始

```bash
pnpm install
pnpm run dev
```

复制 `.env.example` 为 `.env` 后，根据后端环境修改接口地址。

## 常用脚本

- `pnpm run dev`：本地开发
- `pnpm run typecheck`：类型检查
- `pnpm run lint`：代码规范检查
- `pnpm run test`：Vitest 单元测试
- `pnpm run build`：生产构建
- `pnpm run format:write`：统一格式化

## 当前样板模块

- `src/modules/user`
- `src/modules/role`
- `src/modules/department`
- `src/modules/position`
- `src/modules/auth`
- `src/modules/dashboard`

其中 `department` 与 `position` 是完整 CRUD 样板，最适合拿来复制新模块。

## 当前模板已经固定的约定

- `routeManifest` 是菜单、标题、面包屑、鉴权的单一来源
- 会话、401、登出、刷新统一收口在 `src/core/auth`
- 全局请求、拦截器、错误归一化统一收口在 `src/core/http`
- 业务页不处理全局跳转和会话副作用
- 列表页统一通过 `DataTable` 接入，不直接耦合底层表格引擎
- 主题统一由 Ant Design `ConfigProvider` 驱动，自定义组件消费语义变量
