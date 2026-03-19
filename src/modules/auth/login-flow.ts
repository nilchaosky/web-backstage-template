import type { LoginRequest, LoginResponse } from '@/modules/auth/contracts'

interface LoginFlowDeps {
  authenticate: (values: LoginRequest) => Promise<LoginResponse>
  setToken: (token: string, refreshToken: string) => void
  setId: (id: string) => void
  notifySuccess: (message: string) => void
  navigate: (href: string, options?: { replace?: boolean }) => Promise<void>
}

interface SubmitLoginFlowOptions {
  values: LoginRequest
  redirect: string | null | undefined
  deps: LoginFlowDeps
}

const DEFAULT_REDIRECT = '/dashboard'

export const resolvePostLoginRedirect = (redirect: string | null | undefined) => {
  if (!redirect) {
    return DEFAULT_REDIRECT
  }

  if (!redirect.startsWith('/') || redirect.startsWith('//')) {
    return DEFAULT_REDIRECT
  }

  return redirect
}

export const submitLoginFlow = async ({ values, redirect, deps }: SubmitLoginFlowOptions) => {
  const data = await deps.authenticate(values)

  deps.setToken(data.token, data.refresh_token)
  deps.setId(data.id)
  deps.notifySuccess('登录成功')
  await deps.navigate(resolvePostLoginRedirect(redirect), { replace: true })

  return data
}
