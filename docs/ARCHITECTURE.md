# 架构说明

## 整体架构

```
┌──────────────────────────────────────────────────────────┐
│                    前端 (React + Vite)                     │
│  localhost:5173                                           │
│  ┌──────────────────────────────────────────────────────┐ │
│  │  Index.tsx (主页面)                                   │ │
│  │  ├─ Header (标题 + 状态)                             │ │
│  │  ├─ Welcome Section (示例问题 + 数据范围)             │ │
│  │  ├─ Chat Messages (MessageBubble 列表)               │ │
│  │  │   ├─ ThinkingProcess.tsx (6步思考过程)            │ │
│  │  │   └─ ChartRenderer.tsx (图表渲染)                 │ │
│  │  ├─ ChatInput (输入框 + 发送)                        │ │
│  │  └─ Footer (数据范围说明)                             │ │
│  └──────────────────────────────────────────────────────┘ │
│         │ POST /api/query via Vite proxy                  │
│         ▼                                                 │
│  Vite Proxy: /api → http://localhost:3001                 │
└──────────────────────┬───────────────────────────────────┘
                       ↓
┌──────────────────────────────────────────────────────────┐
│                  后端 (Express + SQLite)                   │
│  localhost:3001                                           │
│                                                           │
│  index.ts (入口)                                          │
│  ├─ POST /api/query                                       │
│  │   ├─ detectIntent()     → 理解意图                    │
│  │   ├─ textToSql()        → 生成 SQL                    │
│  │   ├─ execSql()          → 查询数据库                  │
│  │   ├─ recommendChart()   → 推荐图表                    │
│  │   └─ generateInsight()  → 生成洞察                    │
│  ├─ GET /api/health        → 健康检查                    │
│                                                           │
│  database.ts                                              │
│  ├─ getDb()     → 获取数据库连接                          │
│  ├─ initDb()    → 初始化 Schema                          │
│  └─ execSql()   → 执行 SQL                               │
│                                                           │
│  schema.ts                                                │
│  ├─ SCHEMA_SQL  → 建表 + 索引                            │
│  └─ INDEXES_SQL → 5 个独立索引                           │
│                                                           │
│  ai-plugins.ts (★ Coze 填充)                              │
│  ├─ detectIntent(query) → ParsedIntent                    │
│  ├─ textToSql(parsed)   → SQL string                     │
│  ├─ recommendChart()    → ChartType                      │
│  └─ generateInsight()   → Insight string                 │
└──────────────────────┬───────────────────────────────────┘
                       ↓
┌──────────────────────────────────────────────────────────┐
│                  SQLite 数据库 (sql.js)                    │
│  backend/data/ecommerce.db (200,219 行)                   │
│                                                           │
│  orders (40,000 行)                                       │
│  ├─ OrderID / OrderDate / CustomerID                     │
│  ├─ CustomerName / Region / PaymentMethod / OrderStatus  │
│  └─ INDEX: Region, OrderDate, OrderStatus                │
│                                                           │
│  order_details (160,159 行)                               │
│  ├─ OrderID / ProductID / ProductName                    │
│  ├─ Quantity / UnitPrice / Discount / TotalAmount         │
│  └─ INDEX: ProductName, OrderID                          │
│                                                           │
│  sales_targets (60 行)                                    │
│  └─ Month / Year / Region / SalesPerson / TargetAmount    │
└──────────────────────────────────────────────────────────┘
```

## 前端组件树

```
App.tsx
└── Index.tsx (主页面，管理状态)
    ├── Header (标题 + 连接状态指示器)
    ├── Welcome Section (首次访问显示)
    │   ├── 示例问题列表 (5 个可点击)
    │   └── 数据范围说明卡片
    ├── MessageBubble[] (消息列表)
    │   ├── ThinkingProcess (6 步渐进展示)
    │   │   └── 步骤 3: SQL 代码块 (可折叠)
    │   └── ChartRenderer (根据 chartType 渲染)
    │       ├── Recharts BarChart / LineChart / PieChart
    │       └── 或 Table 表格展示
    ├── ChatInput (输入框 + 发送按钮)
    └── Footer (数据范围 + 技术栈说明)
```

## 后端数据流

```
用户输入 → detectIntent() → { intentType, dimensions, metrics }
                  ↓
        textToSql(parsed) → "SELECT ..."
                  ↓
        execSql(sql) → data[]
                  ↓
        recommendChart(intentType, data) → "bar"
                  ↓
        generateInsight(data, intentType) → "洞察文本..."
                  ↓
        返回 QueryResponse (thinkingSteps + data + chartType + insight)
```

## 文件职责清单

### 前端
| 文件 | 职责 |
|------|------|
| `src/pages/Index.tsx` | 主页面状态管理、消息流控制、上下文管理 |
| `src/components/MessageBubble.tsx` | 消息气泡渲染，含思考过程和图表 |
| `src/components/ThinkingProcess.tsx` | 6 步思考过程渐进式动画展示 |
| `src/components/ChartRenderer.tsx` | 图表渲染（柱状/折线/饼图/横向条形/表格） |
| `src/components/ChatInput.tsx` | 输入框 + 发送按钮 + 快捷示例 |
| `src/lib/api.ts` | API 通信层（fetch → POST /api/query） |
| `src/data/mockData.ts` | Mock 数据（5 示例 + 3 追问 + 思考步骤） |

### 后端
| 文件 | 职责 |
|------|------|
| `src/index.ts` | Express 入口、路由定义、6 步流程编排 |
| `src/database.ts` | SQLite 连接管理、init/exec |
| `src/schema.ts` | 建表 SQL + 索引定义 |
| `src/types.ts` | QueryRequest/Response/ParsedIntent 类型 |
| `src/ai-plugins.ts` | ★ 4 个 AI 插件（Coze 填充） |

### 数据
| 文件 | 大小 | 说明 |
|------|------|------|
| `data/ecommerce.db` | ~30MB | SQLite 数据库，200,219 行 |
| `data/orders.csv` | 40,000 行 | 订单主表 CSV |
| `data/order_details.csv` | 160,159 行 | 订单明细 CSV |
| `data/sales_targets.csv` | 60 行 | 销售目标 CSV |
