import type { SearchSchema } from '@/shared/table/DataTable'

export const positionSearchSchema: SearchSchema = {
  type: 'object',
  properties: {
    name: {
      title: '岗位名称',
      type: 'string',
      placeholder: '请输入岗位名称',
    },
    code: {
      title: '岗位编码',
      type: 'string',
      placeholder: '请输入岗位编码',
    },
    department_name: {
      title: '所属部门',
      type: 'string',
      placeholder: '请输入所属部门',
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
