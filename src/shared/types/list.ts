export interface ListQuery<TInput = unknown> {
  current: number
  size: number
  input?: TInput
}

export interface ListResult<TRecord> {
  records: TRecord[]
  total: number
}
