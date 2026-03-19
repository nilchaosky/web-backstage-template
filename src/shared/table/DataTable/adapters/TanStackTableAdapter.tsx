import {
  flexRender,
  functionalUpdate,
  getCoreRowModel,
  useReactTable,
  type CellContext,
  type ColumnDef,
  type RowSelectionState,
  type Updater,
} from '@tanstack/react-table'
import { Button, Checkbox, Empty, Form, Input, Pagination, Select, Space, Spin } from 'antd'
import type { CheckboxChangeEvent } from 'antd/es/checkbox'
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ComponentType, ReactElement, ReactNode, Ref } from 'react'
import type { DataTableAdapterProps, DataTableAdapterRef } from './types'
import type { DataTableColumn, SchemaProperty } from '../types'
import { compactSearchParams } from '../utils'
import { getRecordKey, mergeSelectedRowKeys, resolvePaginationChange } from './utils'

type AlignType = 'left' | 'center' | 'right'

interface ColumnMeta {
  align?: AlignType
  width?: number | string
  fixed?: 'left' | 'right'
  className?: string
}

interface TableRequestState {
  current: number
  pageSize: number
  searchValues: Record<string, unknown>
}

type TanStackColumnDef<T> = ColumnDef<T> & {
  meta?: ColumnMeta
}

const isColumnGroup = <T,>(
  column: DataTableColumn<T>
): column is DataTableColumn<T> & { children: DataTableColumn<T>[] } => {
  return Array.isArray(column.children) && column.children.length > 0
}

const getDataIndexValue = <T,>(record: T, dataIndex?: DataTableColumn<T>['dataIndex']) => {
  if (dataIndex === undefined) {
    return undefined
  }

  const path = Array.isArray(dataIndex) ? dataIndex : [dataIndex]
  return path.reduce<unknown>((current, segment) => {
    if (current === null || current === undefined) {
      return undefined
    }
    if (typeof current !== 'object') {
      return undefined
    }
    return (current as Record<string, unknown>)[String(segment)]
  }, record as unknown)
}

const renderFallbackValue = (value: unknown): ReactNode => {
  if (value === null || value === undefined || value === '') {
    return '-'
  }

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return String(value)
  }

  if (typeof value === 'boolean') {
    return value ? 'true' : 'false'
  }

  return '-'
}

const getColumnClassName = (meta?: ColumnMeta) => {
  return (
    [meta?.fixed ? `is-fixed-${meta.fixed}` : undefined, meta?.className]
      .filter(Boolean)
      .join(' ') || undefined
  )
}

const getColumnId = <T,>(column: DataTableColumn<T>, index: number) => {
  if (column.key) {
    return String(column.key)
  }
  if (column.dataIndex !== undefined) {
    if (Array.isArray(column.dataIndex)) {
      return column.dataIndex.map(String).join('.')
    }
    return String(column.dataIndex)
  }
  return `column-${index}`
}

const toTanStackColumns = <T,>(columns: DataTableColumn<T>[]): TanStackColumnDef<T>[] => {
  return columns.map((column, index) => {
    if (isColumnGroup(column)) {
      return {
        id: getColumnId(column, index),
        header: () => column.title,
        columns: toTanStackColumns(column.children),
        meta: {
          align: column.align as AlignType | undefined,
          width: column.width,
          fixed: column.fixed as 'left' | 'right' | undefined,
          className: column.className,
        },
      }
    }

    const columnId = getColumnId(column, index)
    return {
      id: columnId,
      accessorFn: (row) => getDataIndexValue(row, column.dataIndex),
      header: () => column.title,
      cell: (context: CellContext<T, unknown>) => {
        const value = context.getValue()
        if (column.render) {
          return column.render(value, context.row.original, context.row.index)
        }
        return renderFallbackValue(value)
      },
      meta: {
        align: column.align as AlignType | undefined,
        width: column.width,
        fixed: column.fixed as 'left' | 'right' | undefined,
        className: column.className,
      },
    }
  })
}

const buildSelectOptions = (property: SchemaProperty) => {
  return (property.enum ?? []).map((value, index) => ({
    label: property.enumNames?.[index] ?? String(value),
    value,
  }))
}

const renderSearchField = (property: SchemaProperty) => {
  if (property.widget === 'select') {
    return (
      <Select
        allowClear
        placeholder={property.placeholder}
        options={buildSelectOptions(property)}
        style={{ minWidth: 160 }}
        {...property.props}
      />
    )
  }

  return (
    <Input
      allowClear
      placeholder={property.placeholder}
      style={{ minWidth: 180 }}
      {...property.props}
    />
  )
}

function TanStackTableAdapterInner<T>(
  {
    request,
    columns,
    rowKey,
    rowSelection,
    title,
    pagination,
    searchSchema,
    toolbarRender,
  }: DataTableAdapterProps<T>,
  ref: Ref<DataTableAdapterRef>
) {
  const [form] = Form.useForm<Record<string, unknown>>()
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [pageSize, setPageSize] = useState(pagination.pageSize)
  const [searchValues, setSearchValues] = useState<Record<string, unknown>>({})
  const requestVersionRef = useRef(0)
  const requestRef = useRef(request)

  useEffect(() => {
    requestRef.current = request
  }, [request])

  const runRequest = useCallback(
    async ({
      current: nextCurrent,
      pageSize: nextPageSize,
      searchValues: nextSearchValues,
    }: TableRequestState) => {
      const requestId = requestVersionRef.current + 1
      requestVersionRef.current = requestId

      setLoading(true)
      try {
        const result = await requestRef.current({
          current: nextCurrent,
          pageSize: nextPageSize,
          ...nextSearchValues,
        })

        if (requestVersionRef.current !== requestId) {
          return
        }

        setData(result.success ? result.data : [])
        setTotal(result.success ? result.total : 0)
      } finally {
        if (requestVersionRef.current === requestId) {
          setLoading(false)
        }
      }
    },
    []
  )

  useEffect(() => {
    void runRequest({ current, pageSize, searchValues })
  }, [current, pageSize, runRequest, searchValues])

  useImperativeHandle(
    ref,
    () => ({
      refresh: async () => {
        await runRequest({ current, pageSize, searchValues })
      },
    }),
    [current, pageSize, runRequest, searchValues]
  )

  const controlledSelectedRowKeys = useMemo(
    () => rowSelection?.selectedRowKeys ?? [],
    [rowSelection?.selectedRowKeys]
  )

  const rowSelectionState = useMemo<RowSelectionState>(() => {
    return controlledSelectedRowKeys.reduce<RowSelectionState>((acc, key) => {
      acc[String(key)] = true
      return acc
    }, {})
  }, [controlledSelectedRowKeys])

  const handleRowSelectionChange = useCallback(
    (updater: Updater<RowSelectionState>) => {
      if (!rowSelection?.onChange) {
        return
      }

      const nextState = functionalUpdate(updater, rowSelectionState)
      const { selectedKeys, selectedRows } = mergeSelectedRowKeys({
        records: data,
        rowKey,
        controlledSelectedRowKeys,
        nextState,
      })

      rowSelection.onChange(selectedKeys, selectedRows, { type: 'manual' } as never)
    },
    [controlledSelectedRowKeys, data, rowKey, rowSelection, rowSelectionState]
  )

  const tanstackColumns = useMemo<TanStackColumnDef<T>[]>(() => {
    const nextColumns = toTanStackColumns(columns)

    if (!rowSelection) {
      return nextColumns
    }

    return [
      {
        id: '__select__',
        header: ({ table }) => {
          const checked = table.getIsAllPageRowsSelected()
          const indeterminate = table.getIsSomePageRowsSelected() && !checked
          return (
            <Checkbox
              checked={checked}
              indeterminate={indeterminate}
              onChange={(event: CheckboxChangeEvent) =>
                table.toggleAllPageRowsSelected(event.target.checked)
              }
            />
          )
        },
        cell: ({ row }) => {
          return (
            <Checkbox
              checked={row.getIsSelected()}
              disabled={!row.getCanSelect()}
              onChange={(event: CheckboxChangeEvent) => row.toggleSelected(event.target.checked)}
            />
          )
        },
        enableSorting: false,
        meta: {
          align: 'center',
          width: 56,
          fixed: 'left',
        },
      },
      ...nextColumns,
    ]
  }, [columns, rowSelection])

  const table = useReactTable({
    data,
    columns: tanstackColumns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
    state: {
      rowSelection: rowSelectionState,
    },
    enableRowSelection: !!rowSelection,
    getRowId: (originalRow) => getRecordKey(rowKey, originalRow),
    onRowSelectionChange: handleRowSelectionChange,
  })

  const searchProperties = searchSchema?.properties ? Object.entries(searchSchema.properties) : []

  const handleSearch = useCallback(() => {
    const values = compactSearchParams(form.getFieldsValue())
    setCurrent(1)
    setSearchValues(values)
  }, [form])

  const handleReset = useCallback(() => {
    form.resetFields()
    setCurrent(1)
    setSearchValues({})
  }, [form])

  const tableRows = table.getRowModel().rows

  return (
    <div className="tanstack-table-shell">
      {(searchProperties.length > 0 || toolbarRender) && (
        <div className="tanstack-table-toolbar">
          {searchProperties.length > 0 ? (
            <Form
              form={form}
              layout="inline"
              className="tanstack-table-search"
              onFinish={handleSearch}
            >
              {searchProperties.map(([name, property]) => (
                <Form.Item key={name} label={property.title} name={name}>
                  {renderSearchField(property)}
                </Form.Item>
              ))}
              <Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit">
                    搜索
                  </Button>
                  <Button onClick={handleReset}>重置</Button>
                </Space>
              </Form.Item>
            </Form>
          ) : (
            <span />
          )}
          {toolbarRender ? (
            <div className="tanstack-table-toolbar-extra">{toolbarRender}</div>
          ) : null}
        </div>
      )}

      {title ? <div className="tanstack-table-title">{title}</div> : null}

      <Spin spinning={loading}>
        <div className="tanstack-table-container">
          <table className="tanstack-table">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const meta = header.column.columnDef.meta as ColumnMeta | undefined
                    return (
                      <th
                        key={header.id}
                        className={getColumnClassName(meta)}
                        style={{
                          width: meta?.width,
                          textAlign: meta?.align ?? 'left',
                        }}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    )
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {tableRows.length > 0 ? (
                tableRows.map((row) => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map((cell) => {
                      const meta = cell.column.columnDef.meta as ColumnMeta | undefined
                      return (
                        <td
                          key={cell.id}
                          className={getColumnClassName(meta)}
                          style={{
                            width: meta?.width,
                            textAlign: meta?.align ?? 'left',
                          }}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      )
                    })}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={table.getVisibleLeafColumns().length || 1}>
                    <div className="tanstack-table-empty">
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无数据" />
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Spin>

      <div className="tanstack-table-footer">
        <Pagination
          current={current}
          pageSize={pageSize}
          total={total}
          showSizeChanger={pagination.showSizeChanger}
          showQuickJumper={pagination.showQuickJumper}
          showTotal={pagination.showTotal}
          onChange={(page, size) => {
            const nextState = resolvePaginationChange({
              page,
              pageSize: size,
              currentPageSize: pageSize,
            })

            setCurrent(nextState.current)
            setPageSize(nextState.pageSize)
          }}
        />
      </div>
    </div>
  )
}

export const TanStackTableAdapter = forwardRef(TanStackTableAdapterInner) as <T>(
  props: DataTableAdapterProps<T> & { ref?: Ref<DataTableAdapterRef> }
) => ReactElement

if (typeof TanStackTableAdapter !== 'undefined' && 'displayName' in TanStackTableAdapter) {
  ;(TanStackTableAdapter as ComponentType & { displayName?: string }).displayName =
    'TanStackTableAdapter'
}
