import type { SearchSchema } from '@/shared/table/DataTable'

export const departmentSearchSchema: SearchSchema = {
  type: 'object',
  properties: {
    name: {
      title: '部门名称',
      type: 'string',
      placeholder: '请输入部门名称',
    },
    code: {
      title: '部门编码',
      type: 'string',
      placeholder: '请输入部门编码',
    },
    status: {
      title: '状态',
      type: 'number',
      widget: 'select',
      placeholder: '请选择状态',
      enum: [1, 0],
      enumNames: ['启用', '停用'],
    },
  },
}
