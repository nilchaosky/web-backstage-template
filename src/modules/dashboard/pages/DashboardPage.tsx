import { Result, Typography } from 'antd'
import { ToolOutlined } from '@ant-design/icons'

const { Title, Paragraph } = Typography

function Dashboard() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100%',
        padding: '40px 20px',
      }}
    >
      <Result
        icon={<ToolOutlined style={{ fontSize: 72, color: 'var(--app-primary)' }} />}
        title={
          <Title level={2} style={{ marginTop: 16 }}>
            仪表盘
          </Title>
        }
        subTitle={
          <Paragraph style={{ fontSize: 16, color: 'var(--app-text-secondary)' }}>
            内容正在建设中，后续可在这里接入统计卡片、告警和快捷入口。
          </Paragraph>
        }
      />
    </div>
  )
}

export default Dashboard
