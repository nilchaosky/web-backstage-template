import { Result, Button } from 'antd'
import { useNavigate } from '@tanstack/react-router'

function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <Result
      status="404"
      title="404"
      subTitle="抱歉，页面不存在。"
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

export default NotFoundPage
