export type MessageRole = 'user' | 'assistant';

export type ThinkingStepStatus = 'pending' | 'active' | 'done';

export interface ThinkingStep {
  id: number;
  label: string;
  detail: string;
  tags?: string[];
  code?: { lang: string; content: string };
  status: ThinkingStepStatus;
}

export type ChartType = 'line' | 'bar' | 'pie' | 'horizontalBar' | 'table';

export interface TableColumn {
  key: string;
  label: string;
}

export interface ChartData {
  type: ChartType;
  title: string;
  insight: string;
  data: Record<string, string | number>[];
  columns?: TableColumn[];
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  thinking?: ThinkingStep[];
  thinkingDone?: boolean;
  chart?: ChartData;
  actions?: { label: string; value: string }[];
}

export interface ExampleQuery {
  id: string;
  text: string;
  chartType: ChartType;
}
