import request from '@/utils/requests.ts'

export interface ProjectExpenditureItem {
  department: string
  financial_code: string
  project_type: string
  project_name: string
  expenditure_desc: string
}

export interface ImportResponse {
  code: number
  msg: string
  count: number
}

export interface QueryResponse {
  code: number
  count: number
  data: ProjectExpenditureItem[]
}

// 上传 Excel 导入项目支出范围
export const importProjectExpenditureApi = (file: File): Promise<ImportResponse> => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post('/project-expenditure/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }) as Promise<ImportResponse>
}

// 根据财务编号查询项目支出范围
export const queryProjectExpenditureApi = (keyword: string): Promise<QueryResponse> => {
  return request.get('/project-expenditure/query', {
    params: { keyword }
  }) as Promise<QueryResponse>
}
