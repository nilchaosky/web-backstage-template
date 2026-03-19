import { useState, useEffect, useRef, useCallback } from 'react'
import { Select, Spin, Empty } from 'antd'
import type { SelectProps } from 'antd'
import { useDebounceSearch } from '@/shared/hooks/useDebounceSearch'
import InfiniteScrollList from './InfiniteScrollList'

export interface PaginatedSelectOption {
  label: string
  value: string | number
  disabled?: boolean
  [key: string]: unknown
}

interface PaginatedSelectProps extends Omit<
  SelectProps,
  | 'options'
  | 'loading'
  | 'onPopupScroll'
  | 'popupRender'
  | 'showSearch'
  | 'onSearch'
  | 'filterOption'
> {
  request: (
    page: number,
    pageSize: number,
    searchValue: string
  ) => Promise<{
    records: PaginatedSelectOption[]
    total: number
    hasMore: boolean
  }>
  pageSize?: number
  debounceWait?: number
  emptyText?: string
}

function PaginatedSelectComponent({
  request,
  pageSize = 20,
  debounceWait = 500,
  emptyText = '暂无数据',
  ...selectProps
}: PaginatedSelectProps) {
  const [options, setOptions] = useState<PaginatedSelectOption[]>([])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)
  const { setSearchValue, debouncedSearchValue } = useDebounceSearch('', debounceWait)
  const loadingRef = useRef(false)

  const fetchData = useCallback(
    async (currentPage: number, currentSearchValue: string, reset = false) => {
      if (loadingRef.current) {
        return
      }

      loadingRef.current = true
      setLoading(true)

      try {
        const result = await request(currentPage, pageSize, currentSearchValue)

        if (reset) {
          setOptions(result.records)
        } else {
          setOptions((prev) => [...prev, ...result.records])
        }

        setHasMore(result.hasMore)
        setPage(currentPage)
      } catch {
        // Keep the select usable even if the request layer has already shown the error.
      } finally {
        setLoading(false)
        loadingRef.current = false
      }
    },
    [pageSize, request]
  )

  const handleSearch = useCallback(
    (value: string) => {
      setSearchValue(value)
    },
    [setSearchValue]
  )

  useEffect(() => {
    setOptions([])
    setPage(1)
    setHasMore(true)
    loadingRef.current = false
    void fetchData(1, debouncedSearchValue, true)
  }, [debouncedSearchValue, fetchData])

  const handlePopupScroll = useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      if (loading || !hasMore) {
        return
      }

      const element = event.target as HTMLElement
      const { scrollTop, scrollHeight, clientHeight } = element

      if (scrollHeight - scrollTop - clientHeight < 50) {
        void fetchData(page + 1, debouncedSearchValue)
      }
    },
    [debouncedSearchValue, fetchData, hasMore, loading, page]
  )

  const renderFooter = () => {
    if (loading && options.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '12px' }}>
          <Spin size="small" />
        </div>
      )
    }

    if (!loading && options.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '12px' }}>
          <Empty description={emptyText} image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </div>
      )
    }

    if (options.length === 0) {
      return null
    }

    let footerText = '没有更多数据了'
    if (hasMore) {
      footerText = loading ? '加载中...' : '滚动加载更多'
    }

    return (
      <div
        style={{
          textAlign: 'center',
          padding: '8px',
          color: 'var(--app-text-secondary)',
          fontSize: '12px',
        }}
      >
        {footerText}
      </div>
    )
  }

  return (
    <Select
      {...selectProps}
      showSearch
      onSearch={handleSearch}
      filterOption={false}
      loading={loading}
      options={options}
      onPopupScroll={handlePopupScroll}
      popupRender={(menu) => (
        <>
          {menu}
          {renderFooter()}
        </>
      )}
    />
  )
}

const PaginatedSelect = PaginatedSelectComponent as typeof PaginatedSelectComponent & {
  InfiniteScrollList: typeof InfiniteScrollList
}

PaginatedSelect.InfiniteScrollList = InfiniteScrollList

export default PaginatedSelect
