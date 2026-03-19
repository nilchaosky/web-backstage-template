import { useState, useEffect, useRef, useCallback } from 'react'
import { List, Spin, Empty, theme } from 'antd'
import type { ReactNode } from 'react'

const { useToken } = theme

interface InfiniteScrollListProps<T> {
  request: (
    page: number,
    pageSize: number,
    searchValue: string
  ) => Promise<{
    records: T[]
    total: number
    hasMore: boolean
  }>
  renderItem: (item: T, index: number) => ReactNode
  searchValue: string
  pageSize?: number
  emptyText?: string
}

function InfiniteScrollList<T extends { id: string | number }>({
  request,
  renderItem,
  searchValue,
  pageSize = 20,
  emptyText = '暂无数据',
}: InfiniteScrollListProps<T>) {
  const { token } = useToken()
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)
  const containerRef = useRef<HTMLDivElement>(null)
  const loadingRef = useRef(false)

  const fetchData = useCallback(
    async (currentPage: number, reset = false) => {
      if (loadingRef.current) {
        return
      }

      loadingRef.current = true
      setLoading(true)

      try {
        const result = await request(currentPage, pageSize, searchValue)

        if (reset) {
          setData(result.records)
        } else {
          setData((prev) => [...prev, ...result.records])
        }

        setHasMore(result.hasMore)
        setPage(currentPage)
      } catch {
        // 组件不吞掉全局反馈，只避免中断滚动列表渲染。
      } finally {
        setLoading(false)
        loadingRef.current = false
      }
    },
    [pageSize, request, searchValue]
  )

  useEffect(() => {
    setData([])
    setPage(1)
    setHasMore(true)
    loadingRef.current = false
    void fetchData(1, true)
  }, [fetchData, searchValue])

  const handleScroll = useCallback(() => {
    if (!containerRef.current || loading || !hasMore) {
      return
    }

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current
    if (scrollHeight - scrollTop - clientHeight < 100) {
      void fetchData(page + 1)
    }
  }, [fetchData, hasMore, loading, page])

  useEffect(() => {
    const container = containerRef.current
    if (!container) {
      return
    }

    container.addEventListener('scroll', handleScroll)
    return () => {
      container.removeEventListener('scroll', handleScroll)
    }
  }, [handleScroll])

  const footer = (() => {
    if (loading) {
      return (
        <div style={{ textAlign: 'center', padding: token.padding }}>
          <Spin />
        </div>
      )
    }

    if (hasMore) {
      return (
        <div
          style={{
            textAlign: 'center',
            padding: token.padding,
            color: 'var(--app-text-secondary)',
          }}
        >
          滚动加载更多
        </div>
      )
    }

    if (data.length > 0) {
      return (
        <div
          style={{
            textAlign: 'center',
            padding: token.padding,
            color: 'var(--app-text-secondary)',
          }}
        >
          没有更多数据了
        </div>
      )
    }

    return null
  })()

  return (
    <div
      ref={containerRef}
      style={{
        height: '100%',
        overflow: 'auto',
      }}
    >
      {data.length === 0 && !loading ? (
        <Empty description={emptyText} />
      ) : (
        <List
          dataSource={data}
          renderItem={(item, index) => (
            <List.Item key={item.id}>{renderItem(item, index)}</List.Item>
          )}
          footer={footer}
        />
      )}
    </div>
  )
}

export default InfiniteScrollList
