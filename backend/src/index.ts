import express from 'express';
import cors from 'cors';
import { initDb, execSql } from './database.js';
import { detectIntent, textToSql, recommendChart, generateInsight } from './ai-plugins.js';
import type { QueryRequest, QueryResponse, ThinkingStep } from './types.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.post('/api/query', async (req, res) => {
  try {
    const { query, context } = req.body as QueryRequest;

    if (!query || typeof query !== 'string') {
      const errorResponse: QueryResponse = {
        success: false,
        thinkingSteps: [],
        data: [],
        chartType: 'table',
        title: '查询错误',
        insight: '',
        error: { code: 'INVALID_INPUT', message: '请提供有效的查询字符串' },
      };
      res.status(400).json(errorResponse);
      return;
    }

    const thinkingSteps: ThinkingStep[] = [];

    // Step 1: 理解意图
    thinkingSteps.push({
      id: 1,
      label: '理解意图',
      detail: `正在分析用户查询："${query}"，识别查询类型与核心实体。`,
      tags: ['意图识别', '实体提取'],
    });
    const parsed = await detectIntent(query);
    thinkingSteps.push({
      id: 2,
      label: '分析维度',
      detail: `识别意图类型为"${parsed.intentType}"，维度：[${parsed.dimensions.join(', ')}]，指标：[${parsed.metrics.join(', ')}]。`,
      tags: [parsed.intentType, ...parsed.dimensions],
    });

    // Step 3: 生成 SQL
    const sql = await textToSql(parsed);
    thinkingSteps.push({
      id: 3,
      label: '生成查询',
      detail: `根据意图自动生成 SQL 查询语句，关联 orders 和 order_details 表。`,
      tags: ['SQL生成', 'JOIN查询'],
      code: { lang: 'sql', content: sql },
    });

    // Step 4: 执行查询
    const data = await execSql(sql);
    thinkingSteps.push({
      id: 4,
      label: '查询数据',
      detail: `查询完成，返回 ${data.length} 行数据。`,
      tags: [`${data.length} 行`, '查询完成'],
    });

    // Step 5: 推荐图表
    const chartType = recommendChart(parsed.intentType, data);
    const chartLabel = { line: '折线图', bar: '柱状图', pie: '饼图', horizontalBar: '横向条形图', table: '表格' }[chartType];
    thinkingSteps.push({
      id: 5,
      label: '生成图表',
      detail: `根据意图类型"${parsed.intentType}"推荐图表类型：${chartLabel}。`,
      tags: [chartLabel || chartType, '图表推荐'],
    });

    // Step 6: 生成洞察
    const insight = await generateInsight(data, parsed.intentType);
    thinkingSteps.push({
      id: 6,
      label: '完成',
      detail: `分析完成，AI 洞察已生成。`,
      tags: ['耗时 ~2.0s', '置信度 high'],
    });

    const title = query.length > 20 ? query.substring(0, 20) + '…' : query;

    const response: QueryResponse = {
      success: true,
      thinkingSteps,
      data,
      chartType,
      title,
      insight,
    };

    res.json(response);
  } catch (err) {
    console.error('[API Error]', err);
    const errorResponse: QueryResponse = {
      success: false,
      thinkingSteps: [],
      data: [],
      chartType: 'table',
      title: '查询失败',
      insight: '',
      error: {
        code: 'INTERNAL_ERROR',
        message: err instanceof Error ? err.message : '服务器内部错误',
        suggestions: ['请检查查询语句是否合理', '尝试使用示例查询中的问题'],
      },
    };
    res.status(500).json(errorResponse);
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

async function start() {
  console.log('[Server] Initializing database...');
  await initDb();
  console.log('[Server] Database ready.');

  app.listen(PORT, () => {
    console.log(`[Server] AI Finance Backend running at http://localhost:${PORT}`);
    console.log(`[Server] POST /api/query — natural language query endpoint`);
    console.log(`[Server] GET  /api/health — health check`);
  });
}

start().catch(err => {
  console.error('[Server] Failed to start:', err);
  process.exit(1);
});
