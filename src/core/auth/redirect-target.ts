interface RedirectTargetLocation {
  pathname?: string
  searchStr?: string
  hash?: string
}

export const buildRedirectTarget = (location: RedirectTargetLocation) => {
  const pathname = location.pathname || '/'
  const search = typeof location.searchStr === 'string' ? location.searchStr : ''
  const hash =
    typeof location.hash === 'string' && location.hash.length > 0
      ? `#${location.hash.replace(/^#/, '')}`
      : ''

  return `${pathname}${search}${hash}`
}
