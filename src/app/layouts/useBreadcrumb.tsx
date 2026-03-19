import { APP_NAME } from '@/app/config/app-config'
import { useMatches } from '@tanstack/react-router'

interface MatchWithStaticData {
  staticData?: {
    breadcrumb?: string | string[]
  }
}

export const useBreadcrumb = () => {
  const matches = useMatches() as MatchWithStaticData[]
  const items: Array<{ title: string }> = []

  matches.forEach((match) => {
    const breadcrumb = match.staticData?.breadcrumb
    if (!breadcrumb) {
      return
    }

    if (typeof breadcrumb === 'string') {
      items.push({ title: breadcrumb })
      return
    }

    breadcrumb.forEach((title) => {
      items.push({ title })
    })
  })

  return items.length > 0 ? items : [{ title: APP_NAME }]
}
