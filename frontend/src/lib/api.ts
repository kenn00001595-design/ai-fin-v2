import type { ThinkingStep } from '../types'

export interface QueryContext {
  lastQueryType?: string
  lastDimensions?: string[]
  lastMetrics?: string[]
  lastChartType?: string
  lastQueryId?: string
}

export interface QueryRequest {
  query: string
  context?: QueryContext
}

export interface QueryResponse {
  type: 'bar' | 'line' | 'pie' | 'horizontalBar' | 'table'
  title: string
  insight: string
  data: Record<string, any>[]
  columns?: { key: string; label: string }[]
  thinking?: ThinkingStep[]
}

interface BackendResponse {
  success: boolean
  thinkingSteps: ThinkingStep[]
  data: Record<string, any>[]
  chartType: 'bar' | 'line' | 'pie' | 'horizontalBar' | 'table'
  title: string
  insight: string
  error?: { code: string; message: string }
}

export async function queryApi(request: QueryRequest): Promise<QueryResponse> {
  const response = await fetch('/api/query', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`)
  }

  const raw: BackendResponse = await response.json()

  if (!raw.success) {
    throw new Error(raw.error?.message || '查询失败')
  }

  return {
    type: raw.chartType,
    title: raw.title,
    insight: raw.insight,
    data: raw.data,
    columns: raw.data.length > 0
      ? Object.keys(raw.data[0]).map(k => ({ key: k, label: k }))
      : undefined,
    thinking: raw.thinkingSteps,
  }
}
