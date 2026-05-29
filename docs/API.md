# API 接口文档

## 概览

| 接口 | 方法 | 路径 | 用途 |
|------|------|------|------|
| 查询接口 | POST | `/api/query` | 处理自然语言查询，返回思考过程和结果 |
| 健康检查 | GET | `/api/health` | 服务健康状态 |

---

## 1. POST /api/query

### 请求格式

```json
{
  "query": "各地区销售额是多少？",
  "context": {
    "lastQueryType": "comparison",
    "lastDimensions": ["region"],
    "lastMetrics": ["sales"],
    "lastChartType": "bar"
  }
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `query` | string | 是 | 用户输入的自然语言查询 |
| `context` | object | 否 | 多轮对话上下文 |
| `context.lastQueryType` | string | 否 | 上一次的查询类型 |
| `context.lastDimensions` | string[] | 否 | 上一次的维度 |
| `context.lastMetrics` | string[] | 否 | 上一次的指标 |
| `context.lastChartType` | string | 否 | 上一次的图表类型 |

### 响应格式

```json
{
  "success": true,
  "thinkingSteps": [
    { "id": 1, "label": "理解意图", "detail": "...", "tags": ["意图识别"] },
    { "id": 2, "label": "分析维度", "detail": "...", "tags": ["comparison"] },
    { "id": 3, "label": "生成查询", "detail": "...", "tags": ["SQL生成"], "code": { "lang": "sql", "content": "SELECT ..." } },
    { "id": 4, "label": "查询数据", "detail": "查询完成，返回 5 行数据。", "tags": ["5 行"] },
    { "id": 5, "label": "生成图表", "detail": "...", "tags": ["柱状图"] },
    { "id": 6, "label": "完成", "detail": "分析完成", "tags": ["耗时 ~2.0s"] }
  ],
  "data": [
    { "地区": "华东", "销售额": 28740129.64 },
    { "地区": "华南", "销售额": 21280385.24 }
  ],
  "chartType": "bar",
  "title": "各地区销售额是多少？",
  "insight": "共查询到 5 个数据..."
}
```

### 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `success` | boolean | 查询成功标识 |
| `thinkingSteps` | array | 6 步思考过程，每步包含 id/label/detail/tags/code |
| `data` | array | 查询结果数据，每行是一个键值对对象 |
| `chartType` | string | 图表类型：`line` / `bar` / `pie` / `horizontalBar` / `table` |
| `title` | string | 查询标题 |
| `insight` | string | AI 洞察总结（2-3 句中文） |
| `error` | object | 错误信息（仅失败时返回） |

### thinkingSteps 结构

| 步骤 | label | 说明 | 含 code |
|------|-------|------|---------|
| 1 | 理解意图 | 识别查询类型，提取核心实体 | ❌ |
| 2 | 分析维度 | 分析时间、维度、指标 | ❌ |
| 3 | 生成查询 | 生成 SQL 查询语句 | ✅ SQL |
| 4 | 查询数据 | 执行查询并返回结果 | ❌ |
| 5 | 生成图表 | 选择最佳图表类型 | ❌ |
| 6 | 完成 | 展示 AI 洞察和结果 | ❌ |

---

## 2. GET /api/health

### 响应

```json
{
  "status": "ok",
  "timestamp": "2026-05-29T10:11:28.151Z"
}
```

---

## 3. 错误码

| 错误码 | HTTP 状态码 | 说明 |
|--------|-------------|------|
| `INVALID_INPUT` | 400 | 空输入或无效查询字符串 |
| `INTERNAL_ERROR` | 500 | 服务器内部错误 |

---

## 4. 数据流示例

```
用户输入："各地区销售额是多少？"

1. 前端 POST /api/query { query: "各地区销售额是多少？" }
2. 后端处理：
   ├─ detectIntent() → { intentType: "comparison", dimensions: ["region"], metrics: ["sales"] }
   ├─ textToSql() → SELECT o.Region, SUM(od.TotalAmount) FROM orders o JOIN order_details od ...
   ├─ execSql() → 执行 SQL，返回 5 行数据
   ├─ recommendChart() → "bar" (柱状图适合地区对比)
   └─ generateInsight() → "华东销售额最高..."
3. 返回响应（thinkingSteps + data + chartType + insight）
4. 前端渲染（思考过程动画 + 图表 + 洞察）
```
