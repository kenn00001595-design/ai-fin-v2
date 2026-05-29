# Coze 平台协作指南

## 你的任务

在 `backend/src/ai-plugins.ts` 中有 **4 个 AI 插件存根函数**，当前为基于规则/Mock 的实现（仅支持 5 个固定示例问题）。你需要用 LLM 调用替换它们，使系统能处理任意自然语言查询。

---

## 一、你需要读的代码

| 文件 | 说明 |
|------|------|
| `backend/src/ai-plugins.ts` | ★ 核心文件，4 个函数在此 |
| `backend/src/types.ts` | ParsedIntent 等类型定义 |
| `backend/src/schema.ts` | 数据库 Schema（3 张表结构） |
| `backend/src/index.ts` | 6 步思考流程编排（了解函数如何被调用） |
| `docs/API.md` | API 请求/响应格式 |

---

## 二、4 个插件详细说明

### 插件 1: `detectIntent(query: string): Promise<ParsedIntent>`

**当前实现**：40 行关键词匹配（if/else 检测"趋势"/"占比"/"排名"等）

**Coze 要做**：替换为 LLM 调用

**输入**：用户自然语言查询（如 "华北地区上个月销售额是多少？"）

**输出**：
```typescript
interface ParsedIntent {
  intentType: 'comparison' | 'trend' | 'proportion' | 'ranking' | 'value' | 'unknown';
  dimensions: string[];    // ['region', 'product', 'time', 'status']
  metrics: string[];       // ['sales', 'quantity', 'count']
  timeRange?: { start?: string; end?: string };
}
```

**LLM Prompt 模板建议**：
```
你是一个电商数据分析助手。根据用户的自然语言查询，分析并返回意图类型。

数据库 Schema:
- orders(OrderID, OrderDate, CustomerID, CustomerName, Region, PaymentMethod, OrderStatus)
- order_details(OrderID, ProductID, ProductName, Quantity, UnitPrice, Discount, TotalAmount)
- sales_targets(Month, Year, Region, SalesPerson, TargetAmount)

意图类型: comparison(对比) / trend(趋势) / proportion(占比) / ranking(排名) / value(数值) / unknown(未知)
维度: region(地区) / product(产品) / time(时间) / status(订单状态)
指标: sales(销售额) / quantity(销量) / count(计数)

用户查询: "{query}"

返回 JSON: {"intentType": "...", "dimensions": [...], "metrics": [...], "timeRange": {...}}
```

---

### 插件 2: `textToSql(parsed: ParsedIntent): Promise<string>`

**当前实现**：if/else 模板匹配 5 种场景（地区/月度/产品/TOP N/状态）

**Coze 要做**：替换为 LLM NL2SQL 调用

**输入**：`ParsedIntent` 对象（来自 `detectIntent`）

**输出**：SQLite 兼容的 SELECT 查询语句（纯字符串，不含 markdown 代码块标记）

**LLM Prompt 模板建议**：
```
你是一个 SQL 专家。根据以下数据库 Schema 和用户意图，生成一条 SQLite 兼容的 SELECT 查询。

Schema:
- orders(OrderID TEXT PK, OrderDate TEXT, CustomerID TEXT, CustomerName TEXT, Region TEXT, PaymentMethod TEXT, OrderStatus TEXT)
- order_details(OrderID TEXT FK→orders, ProductID TEXT, ProductName TEXT, Quantity INTEGER, UnitPrice REAL, Discount REAL, TotalAmount REAL)
- sales_targets(Month TEXT, Year INTEGER, Region TEXT, SalesPerson TEXT, TargetAmount REAL)

意图信息: {JSON.stringify(parsed)}

要求:
- 只返回纯 SQL 语句，不要包含 markdown 代码块标记
- 列名使用中文别名
- 趋势查询使用 substr(OrderDate, 1, 7) 提取年月
- 使用 JOIN 关联 orders 和 order_details（ON o.OrderID = od.OrderID）
```

---

### 插件 3: `recommendChart(intentType: string, data: Record<string, string|number>[]): ChartType`

**当前实现**：硬编码规则引擎（5 行 switch）

**Coze 建议**：**无需修改**。当前规则已满足需求：
- trend → line(折线图)
- comparison → bar(柱状图)
- proportion → pie(饼图)
- ranking → horizontalBar(横向条形图)
- value/unknown → table(表格)

如需要更智能的推荐（如根据数据维度数量自动判断），可用 LLM 增强。

---

### 插件 4: `generateInsight(data: Record<string, string|number>[], intentType: string): Promise<string>`

**当前实现**：7 行模板文本（找最大/最小值，计算趋势方向）

**Coze 要做**：替换为 LLM 调用

**输入**：查询结果数据数组 + 意图类型

**输出**：2-3 句中文业务洞察

**LLM Prompt 模板建议**：
```
你是一个电商数据分析师。根据以下查询结果数据生成 2-3 句中文业务洞察。

意图类型: {intentType}
查询结果摘要: {data 的前 5 行或聚合统计}

要求:
- 用中文回答，语气专业且有洞察力
- 指出关键发现（最大值、最小值、趋势方向等）
- 给出可操作的建议
- 控制在 2-3 句话
```

---

## 三、函数调用关系

```typescript
// backend/src/index.ts 中的 6 步流程
const parsed = await detectIntent(query);          // Step 1+2: 理解意图 + 分析维度
const sql = await textToSql(parsed);               // Step 3: 生成 SQL
const data = await execSql(sql);                   // Step 4: 查询数据库（无需改动）
const chartType = recommendChart(intentType, data); // Step 5: 推荐图表
const insight = await generateInsight(data, intentType); // Step 6: 生成洞察
```

注意：`execSql()` 和 `recommendChart()` 你不需要修改，只需要填充 `detectIntent`、`textToSql`、`generateInsight`。

---

## 四、环境变量

| 变量名 | 说明 | 示例 |
|--------|------|------|
| `COZE_API_KEY` | Coze LLM 服务 API Key | `sk-xxx` |
| `COZE_API_URL` | Coze LLM 服务 API 地址 | `https://api.coze.cn/v1` |

环境变量通过 `process.env` 读取。请在 `backend/src/ai-plugins.ts` 中使用。

---

## 五、不动的前端代码

Coze **不要修改**以下前端代码：
- `frontend/src/pages/Index.tsx` — 主页面逻辑
- `frontend/src/components/` — 所有 UI 组件
- `frontend/src/data/mockData.ts` — Mock 数据
- `frontend/src/lib/api.ts` — API 通信层
- `frontend/vite.config.ts` — 构建配置

前端通过 `POST /api/query` 与后端通信，Coze 只需确保 API 接口格式一致即可。

---

## 六、部署说明

项目部署由 Coze 平台负责。部署时需注意：
1. 安装依赖：`cd backend && npm install`（sql.js WASM 无需编译）
2. 确保 `backend/data/ecommerce.db` 存在（已包含 200,219 行数据）
3. 启动命令：`node backend/src/index.ts`（需先编译 TypeScript）或 `npx tsx backend/src/index.ts`
4. 前端构建：`cd frontend && npm install && npm run build` → `frontend/dist/`
5. 确保前端静态文件由 Express 或反向代理提供服务
6. Vite 代理仅用于开发环境，生产环境需通过反向代理统一路由

---

## 七、常见问题

**Q**: 是否可以修改 `backend/src/schema.ts` 中的数据库结构？
**A**: 不建议。前端 SQL 模板和后端查询逻辑都基于当前 Schema。

**Q**: 多轮对话上下文如何处理？
**A**: 前端 `Index.tsx` 管理上下文状态，通过 `context` 字段传给 `POST /api/query`。Coze 的 `detectIntent` 需要解析上下文中的 `lastQueryType` 等字段来支持追问。

**Q**: 错误处理怎么做？
**A**: 函数出现异常时，抛出 Error 即可，`index.ts` 中的 try/catch 会统一处理并返回友好的错误响应。
