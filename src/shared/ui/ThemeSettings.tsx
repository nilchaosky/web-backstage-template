import type { CSSProperties } from 'react'
import { Button, Drawer, Segmented, Space, Switch, Typography, theme } from 'antd'
import { DEFAULT_PRIMARY_COLOR, useThemeStore } from '@/core/theme/theme-store'

const { Text, Title, Paragraph } = Typography
const { useToken } = theme

const COLOR_PRESETS = [
  { label: '品牌蓝', value: '#1677ff' },
  { label: '青绿', value: '#13c2c2' },
  { label: '翡翠绿', value: '#52c41a' },
  { label: '日暮橙', value: '#fa8c16' },
  { label: '珊瑚红', value: '#f5222d' },
  { label: '暮光粉', value: '#eb2f96' },
]

interface ThemeSettingsProps {
  open: boolean
  onClose: () => void
}

function ThemeSettings({ open, onClose }: ThemeSettingsProps) {
  const { token } = useToken()
  const mode = useThemeStore((state) => state.mode)
  const compact = useThemeStore((state) => state.compact)
  const primaryColor = useThemeStore((state) => state.primaryColor)
  const setTheme = useThemeStore((state) => state.setTheme)
  const setCompact = useThemeStore((state) => state.setCompact)
  const setPrimaryColor = useThemeStore((state) => state.setPrimaryColor)

  const swatchBaseStyle: CSSProperties = {
    width: 36,
    height: 36,
    borderRadius: 999,
    border: '2px solid transparent',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, border-color 0.2s ease',
    boxShadow: 'var(--app-shadow)',
  }

  const handleReset = () => {
    setTheme('light')
    setCompact(false)
    setPrimaryColor(DEFAULT_PRIMARY_COLOR)
  }

  return (
    <Drawer
      title="主题设置"
      placement="right"
      width={360}
      open={open}
      onClose={onClose}
      destroyOnHidden
    >
      <Space direction="vertical" size={24} style={{ width: '100%' }}>
        <section>
          <Title level={5} style={{ marginTop: 0 }}>
            显示模式
          </Title>
          <Paragraph style={{ color: 'var(--app-text-secondary)', marginBottom: token.marginSM }}>
            模板的明暗模式会同时作用于 Ant Design 组件和自定义组件。
          </Paragraph>
          <Segmented
            block
            value={mode}
            options={[
              { label: '浅色', value: 'light' },
              { label: '深色', value: 'dark' },
            ]}
            onChange={(value) => {
              setTheme(value as 'light' | 'dark')
            }}
          />
        </section>

        <section>
          <Title level={5}>主题主色</Title>
          <Paragraph style={{ color: 'var(--app-text-secondary)', marginBottom: token.marginSM }}>
            主色会影响按钮、链接、强调态和部分表格交互反馈。
          </Paragraph>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: token.marginSM,
            }}
          >
            {COLOR_PRESETS.map((preset) => {
              const active = primaryColor === preset.value

              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setPrimaryColor(preset.value)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: token.marginSM,
                    padding: token.paddingSM,
                    borderRadius: token.borderRadiusLG,
                    border: `1px solid ${active ? preset.value : 'var(--app-border-color)'}`,
                    background: 'var(--app-bg-surface)',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    style={{
                      ...swatchBaseStyle,
                      background: preset.value,
                      borderColor: active ? 'var(--app-text-primary)' : 'transparent',
                      transform: active ? 'scale(1.05)' : 'scale(1)',
                    }}
                  />
                  <Text style={{ color: 'var(--app-text-primary)' }}>{preset.label}</Text>
                </button>
              )
            })}
          </div>
        </section>

        <section>
          <Title level={5}>布局密度</Title>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: token.marginMD,
              padding: token.paddingMD,
              border: '1px solid var(--app-border-color)',
              borderRadius: token.borderRadiusLG,
              background: 'var(--app-bg-surface)',
            }}
          >
            <div>
              <Text strong style={{ display: 'block', color: 'var(--app-text-primary)' }}>
                紧凑模式
              </Text>
              <Text type="secondary">适合信息密度更高的后台场景。</Text>
            </div>
            <Switch checked={compact} onChange={setCompact} />
          </div>
        </section>

        <section
          style={{
            padding: token.paddingMD,
            borderRadius: token.borderRadiusLG,
            background: 'var(--app-bg-elevated)',
            border: '1px dashed var(--app-border-color)',
          }}
        >
          <Text strong style={{ color: 'var(--app-text-primary)' }}>
            当前主题预览
          </Text>
          <div
            style={{
              display: 'flex',
              gap: token.marginSM,
              marginTop: token.marginSM,
              alignItems: 'center',
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                background: primaryColor,
                display: 'inline-block',
              }}
            />
            <Text style={{ color: 'var(--app-text-primary)' }}>
              {mode === 'dark' ? '深色' : '浅色'} / {compact ? '紧凑' : '默认'} / {primaryColor}
            </Text>
          </div>
        </section>

        <Button block onClick={handleReset}>
          恢复默认
        </Button>
      </Space>
    </Drawer>
  )
}

export default ThemeSettings
