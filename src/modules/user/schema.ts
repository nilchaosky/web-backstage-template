import type { SearchSchema } from '@/shared/table/DataTable'

export const userSearchSchema: SearchSchema = {
  type: 'object',
  properties: {
    username: {
      title: '用户名',
      type: 'string',
      placeholder: '请输入用户名',
      widget: 'input',
      props: {
        allowClear: true,
      },
    },
    status: {
      title: '状态',
      type: 'number',
      widget: 'select',
      enum: [0, 1],
      enumNames: ['停用', '启用'],
      placeholder: '请选择状态',
      props: {
        allowClear: true,
      },
    },
  },
  displayType: 'row',
  labelWidth: 80,
}
