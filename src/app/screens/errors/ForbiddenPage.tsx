import { Result, Button } from 'antd'
import { useNavigate } from '@tanstack/react-router'

function ForbiddenPage() {
  const navigate = useNavigate()

  return (
    <Result
      status="403"
      title="403"
      subTitle="抱歉，你没有访问该页面的权限。"
      extra={
        <Button
          type="primary"
          onClick={() => {
            void navigate({ to: '/dashboard' })
          }}
        >
          返回首页
        </Button>
      }
    />
  )
}

export default ForbiddenPage
