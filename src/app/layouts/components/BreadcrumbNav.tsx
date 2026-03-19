import { Breadcrumb, theme } from 'antd'
import { useBreadcrumb } from '@/app/layouts/useBreadcrumb'

const { useToken } = theme

function BreadcrumbNav() {
  const { token } = useToken()
  const breadcrumbItems = useBreadcrumb()

  return (
    <div
      style={{
        padding: `${token.padding}px ${token.paddingLG}px`,
        backgroundColor: 'var(--app-bg-breadcrumb)',
        borderTop: '1px solid var(--app-border-color)',
        borderBottom: '1px solid var(--app-border-color)',
        display: 'flex',
        alignItems: 'center',
        minHeight: 48,
      }}
    >
      <Breadcrumb
        items={breadcrumbItems}
        style={{
          fontSize: token.fontSize,
          lineHeight: '1.5',
        }}
      />
    </div>
  )
}

export default BreadcrumbNav
