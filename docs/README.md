# 文档总览

这份总览页只做一件事：帮你先建立全局认知，再决定往哪份细节文档继续看。

## 一句话理解当前模板

这是一个已经完成“纯净收敛”的后台模板：

- 没有历史兼容壳
- 没有双轨目录
- 没有旧 `pages / hooks / store / api / types` 入口
- 只有 `app / core / modules / shared` 这四层主结构

## 先看架构图

```mermaid
flowchart TD
    A[app 应用装配层] --> B[core 基础能力层]
    A --> C[modules 业务模块层]
    A --> D[shared 共享能力层]
    B --> B1[auth 会话与登出]
    B --> B2[http 请求与错误归一化]
    B --> B3[permission 权限语义]
    B --> B4[theme 主题系统]
    C --> C1[user role department position]
    D --> D1[DataTable]
    D --> D2[PaginatedSelect]
    D --> D3[shared types lib hooks]
```

## 先看哪份最合适

| 你现在最想解决什么            | 先读哪份文档                                                                                                 | 读完会得到什么                           |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| 想先抓整体思路                | [从 0 到 1 搭建指南](/E:/Wendellinus/projects/personal/web-backstage-template/docs/0-to-1-admin-template.md) | 知道模板应该按什么顺序搭                 |
| 想判断文件该放哪一层          | [模板边界说明](/E:/Wendellinus/projects/personal/web-backstage-template/docs/template-charter.md)            | 知道什么进 app / core / modules / shared |
| 想新增一个 CRUD 模块          | [新增模块指南](/E:/Wendellinus/projects/personal/web-backstage-template/docs/module-guide.md)                | 知道模块目录、接入顺序和最小套路         |
| 想看登录、菜单、403、按钮权限 | [路由与权限约定](/E:/Wendellinus/projects/personal/web-backstage-template/docs/route-permission.md)          | 知道路由守卫和权限判断怎么统一           |
| 想看主题和表格怎么统一        | [主题与表格约定](/E:/Wendellinus/projects/personal/web-backstage-template/docs/theme-table.md)               | 知道主题源、语义变量和 DataTable 规则    |

## 再用一张表理解四层职责

| 分层      | 解决什么问题               | 典型内容                                            |
| --------- | -------------------------- | --------------------------------------------------- |
| `app`     | 应用怎么启动、页面怎么挂载 | `AppRoot`、Router、Layout、错误页                   |
| `core`    | 全局能力放哪里             | auth、http、permission、theme                       |
| `modules` | 业务模块怎么组织           | `api`、`contracts`、`queries`、`mutations`、`pages` |
| `shared`  | 哪些能力跨模块复用         | `DataTable`、`PaginatedSelect`、共享类型、工具      |

## 当前模板已经具备什么

- Manifest 单一来源路由系统
- TanStack Router 鉴权守卫
- 会话恢复、401 刷新、登出清理
- Query / Mutation 标准数据层
- DataTable 统一列表页入口
- 主题设置与语义主题变量
- 完整门禁：`typecheck / lint / test / build`
