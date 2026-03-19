# 新增模块指南

这份文档只讲一件事：新增一个 CRUD 模块时，按什么套路搭，才能继续留在模板轨道里。

## 先看标准结构

```text
src/modules/<module>/
  api.ts
  contracts.ts
  query-keys.ts
  queries.ts
  mutations.ts
  schema.ts
  columns.tsx
  pages/
    <Module>ManagementPage.tsx
  components/
    Create<Module>Form.tsx
    Update<Module>.tsx
    Delete<Module>.tsx
```

## 页面和模块的职责分工

- `api.ts`：模块接口语义
- `contracts.ts`：模块 DTO 与实体类型
- `query-keys.ts`：缓存 key
- `queries.ts`：查询逻辑
- `mutations.ts`：写操作与失效策略
- `schema.ts`：搜索区 schema
- `columns.tsx`：表格列定义
- `pages/*`：页面组装
- `components/*`：表单、弹窗、删除按钮等模块局部组件

## 推荐搭建顺序

1. 先补 `contracts.ts`
2. 再补 `api.ts`
3. 再补 `query-keys / queries / mutations`
4. 再补 `schema.ts` 和 `columns.tsx`
5. 最后写 `pages/<Module>ManagementPage.tsx`
6. 再把路由挂进 `routeManifest`

## 最小接入清单

| 步骤 | 你要产出什么   | 验证方式                                       |
| ---- | -------------- | ---------------------------------------------- |
| 1    | 模块实体和 DTO | `contracts.ts` 能表达列表和表单数据            |
| 2    | 模块接口       | `api.ts` 只描述接口语义，不做全局副作用        |
| 3    | 查询与写入     | `queries.ts / mutations.ts` 能独立复用         |
| 4    | 搜索与列       | `schema.ts / columns.tsx` 不耦合页面业务副作用 |
| 5    | 页面装配       | 页面只负责组合 `DataTable` 和模块组件          |
| 6    | 路由接入       | 改 Manifest 后菜单、标题、权限都自动生效       |

## 页面层允许做什么

页面层只做这些事：

- 组织搜索参数
- 组织 DataTable
- 组织创建/编辑/删除组件
- 组合 Query / Mutation

页面层不要做这些事：

- 手写 401 处理
- 手写登出跳转
- 手写全局错误提示
- 把接口直接塞到组件里到处调用

## 列表页最小模板

一个标准列表页至少要具备：

- `DataTable`
- `searchSchema`
- `useColumnsHook`
- `fetchData`
- `createModalContent`
- `batchDelete`

## 推荐参考模块

- `src/modules/department`
- `src/modules/position`

它们是当前最适合拿来复制的模板样板。

## 新模块完成标准

- 路由接入后菜单、面包屑、标题自动正确
- 页面层没有手写 401、登出跳转、全局错误提示
- 列表页只通过 `DataTable` 接入
- Query / Mutation 命名和目录结构保持一致
