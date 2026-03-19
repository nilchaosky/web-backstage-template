# 主题与表格约定

## 主题系统

当前模板明确以 Ant Design 为唯一主题源：

- `ConfigProvider` 负责最终 token 生效
- `src/core/theme/theme-store.ts` 负责持久化用户偏好
- `src/core/theme/semantic-theme.ts` 负责把 AntD token 转成模板语义变量

当前已固定的主题能力：

- `light / dark`
- `primaryColor`
- `compact`

## 为什么要有语义主题层

因为后台模板里并不只有 AntD 组件。

如果自定义组件都直接写颜色，主题切换一定会碎。
所以模板统一要求：

- AntD 组件走 AntD token
- 自定义组件走语义 CSS 变量
- 不再硬编码颜色值

## 表格标准件

当前模板规定：页面层只使用 `DataTable`，不直接操作底层 TanStack Table。

这样做的好处是：

- 页面更稳定
- 底层适配器可替换
- CRUD 页面可复制

## DataTable 当前已覆盖的标准能力

- 服务端分页
- 搜索表单
- 行选择
- 跨页选择保留
- 批量删除入口
- 统一加载态 / 空态 / 分页外观

## 使用建议

当你在业务页里写列表时：

- 只组织 `searchSchema`
- 只组织 `columns`
- 只组织 `fetchData`
- 只组织创建/删除动作
- 不要在页面里直接耦合底层表格 API
