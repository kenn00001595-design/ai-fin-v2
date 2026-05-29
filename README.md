# AI 财务 BP Copilot

AI 驱动的财务业务合作伙伴（BP）智能问数助手。支持自然语言查询经营数据，自动生成 SQL、可视化图表和 AI 洞察。

## 技术栈

### 前端
- React 19 + TypeScript 5
- Vite 7 + TailwindCSS 4
- shadcn/ui 组件库
- Recharts 图表库
- Lucide React 图标

### 后端
- Node.js + Express 4
- TypeScript (tsx 运行时)
- SQLite (sql.js WASM)
- 200,219 行合成电商数据

### AI（待 Coze 平台填充）
- 意图识别 (LLM)
- Text-to-SQL (LLM)
- 图表推荐 (规则引擎)
- 洞察生成 (LLM)

## 快速启动

### 前置要求
- Node.js >= 18
- npm >= 9

### 启动后端
```bash
cd backend
npm install
npm run start        # http://localhost:3001
```

### 启动前端
```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

### 访问
浏览器打开 http://localhost:5173，点击示例问题即可体验。

### 重新生成数据（可选）
```bash
cd backend
npm run generate-data      # 生成 20 万行 CSV
npm run import-generated   # 导入 SQLite
```

## 项目结构
```
ai-finance-bp-copilot/
├── docs/                     # 项目文档
│   ├── PRD.md                # 产品需求文档
│   ├── API.md                # API 接口文档
│   ├── ARCHITECTURE.md       # 架构说明
│   └── COZE.md               # Coze 协作指南
├── frontend/                 # 前端项目
│   └── src/
│       ├── components/       # UI 组件
│       ├── data/             # Mock 数据
│       ├── lib/              # API 通信层
│       └── pages/            # 页面
├── backend/                  # 后端项目
│   ├── src/
│   │   ├── index.ts          # Express 入口
│   │   ├── database.ts       # SQLite 连接
│   │   ├── schema.ts         # 数据库 Schema
│   │   ├── types.ts          # 类型定义
│   │   └── ai-plugins.ts     # ★ AI 插件（Coze 填充）
│   ├── scripts/              # 工具脚本
│   └── data/                 # SQLite 数据库
└── scripts/                  # 项目级脚本
```

## Coze 协作
本项目由本地开发 + Coze 平台协作完成：
- **本地完成**：前端 UI、后端 API 路由、数据库、6 步思考流程编排
- **Coze 填充**：4 个 AI 插件（`ai-plugins.ts` 中的 `detectIntent` / `textToSql` / `recommendChart` / `generateInsight`）

详见 [docs/COZE.md](docs/COZE.md) 了解 Coze 需要做的具体工作。
