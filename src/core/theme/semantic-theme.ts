import type { GlobalToken } from 'antd'

export type ThemeMode = 'light' | 'dark'

export interface ThemeSemanticOptions {
  mode: ThemeMode
  compact: boolean
}

const appendAlpha = (color: string, alphaHex: string) => `${color}${alphaHex}`

export const buildSemanticThemeVars = (
  token: GlobalToken,
  options: ThemeSemanticOptions
): Record<string, string> => {
  const headerHeight = options.compact ? '56px' : '64px'
  const contentGap = options.compact ? `${token.paddingSM}px` : `${token.padding}px`

  return {
    '--app-bg-layout': token.colorBgLayout,
    '--app-bg-surface': token.colorBgContainer,
    '--app-bg-elevated': token.colorBgElevated,
    '--app-bg-header': token.colorBgElevated,
    '--app-bg-sidebar': token.colorBgContainer,
    '--app-bg-breadcrumb': token.colorBgContainer,
    '--app-bg-overlay': appendAlpha(token.colorBgMask, 'cc'),
    '--app-border-color': token.colorBorderSecondary,
    '--app-border-strong': token.colorBorder,
    '--app-text-primary': token.colorText,
    '--app-text-secondary': token.colorTextSecondary,
    '--app-text-tertiary': token.colorTextTertiary,
    '--app-primary': token.colorPrimary,
    '--app-primary-hover': token.colorPrimaryHover,
    '--app-primary-active': token.colorPrimaryActive,
    '--app-danger': token.colorError,
    '--app-shadow': token.boxShadowSecondary,
    '--app-radius-sm': `${token.borderRadiusSM}px`,
    '--app-radius': `${token.borderRadiusLG}px`,
    '--app-header-height': headerHeight,
    '--app-content-gap': contentGap,
    '--app-card-padding': `${token.paddingLG}px`,
    '--dt-border-color': token.colorBorderSecondary,
    '--dt-header-bg': token.colorFillAlter,
    '--dt-header-text': token.colorTextHeading,
    '--dt-cell-bg': token.colorBgContainer,
    '--dt-sticky-bg': token.colorBgContainer,
    '--dt-row-hover-bg': token.colorFillSecondary,
    '--dt-toolbar-bg': token.colorBgElevated,
    '--dt-empty-text': token.colorTextSecondary,
  }
}

export const applySemanticThemeVars = (vars: Record<string, string>) => {
  const root = document.documentElement
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value)
  })
}
