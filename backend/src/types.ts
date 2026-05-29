export type ChartType = 'bar' | 'line' | 'pie' | 'horizontalBar' | 'table';

export interface ThinkingStep {
  id: number;
  label: string;
  detail: string;
  tags?: string[];
  code?: { lang: string; content: string };
}

export interface QueryContext {
  lastQueryId?: string;
  lastQueryType?: string;
  lastDimensions?: string[];
  lastMetrics?: string[];
  lastChartType?: string;
}

export interface QueryRequest {
  query: string;
  context?: QueryContext;
}

export interface QueryResponse {
  success: boolean;
  thinkingSteps: ThinkingStep[];
  data: Record<string, string | number>[];
  chartType: ChartType;
  title: string;
  insight: string;
  error?: {
    code: string;
    message: string;
    suggestions?: string[];
  };
}

export interface ParsedIntent {
  intentType: 'comparison' | 'trend' | 'proportion' | 'ranking' | 'value' | 'unknown';
  dimensions: string[];
  metrics: string[];
  timeRange?: { start?: string; end?: string };
}
