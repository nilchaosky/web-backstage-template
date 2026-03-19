export type AppErrorKind = 'network' | 'http' | 'business' | 'auth' | 'unknown'

export interface AppError {
  kind: AppErrorKind
  message: string
  httpStatus?: number
  bizCode?: number | string
  traceId?: string
  userDisplayable: boolean
  cause?: unknown
}

export const createAppError = (input: Partial<AppError> & { message: string }): AppError => {
  return {
    kind: input.kind ?? 'unknown',
    message: input.message,
    httpStatus: input.httpStatus,
    bizCode: input.bizCode,
    traceId: input.traceId,
    userDisplayable: input.userDisplayable ?? true,
    cause: input.cause,
  }
}
