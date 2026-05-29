import type { ChartData, ExampleQuery, ThinkingStep } from '../types';

export const EXAMPLE_QUERIES: ExampleQuery[] = [
  { id: 'q1', text: `各地区销售额是多少？`, chartType: 'bar' },
  { id: 'q2', text: `每月销售趋势如何变化？`, chartType: 'line' },
  { id: 'q3', text: `各产品销量占比是多少？`, chartType: 'pie' },
  { id: 'q4', text: `销量最高的产品有哪些？`, chartType: 'horizontalBar' },
  { id: 'q5', text: `各种订单状态有多少？`, chartType: 'bar' },
];

const Q1_THINKING: Omit<ThinkingStep, 'status'>[] = [
  {
    id: 1, label: `理解意图`,
    detail: `识别查询类型为地区统计汇总，提取核心实体：维度（地区）、指标（销售额）。`,
    tags: [`地区统计`, `销售额`],
  },
  {
    id: 2, label: `分析维度`,
    detail: `业务维度：按 Region 分组；指标：Total Amount（求和）；数据源：订单主表 JOIN 订单明细表。`,
    tags: [`JOIN查询`, `聚合统计`],
  },
  {
    id: 3, label: `生成查询`,
    detail: `关联 Orders 和 OrderDetails 表，按 Region 分组汇总销售额。`,
    tags: [`Orders`, `OrderDetails`],
    code: {
      lang: `sql`,
      content: `SELECT
  o.Region,
  SUM(od.Total Amount) AS TotalSales
FROM Orders o
JOIN OrderDetails od ON o.Order ID = od.Order ID
GROUP BY o.Region
ORDER BY TotalSales DESC;`,
    },
  },
  {
    id: 4, label: `查询数据`,
    detail: `查询完成，返回 5 行地区销售汇总数据。`,
    tags: [`5 行`, `已排序`],
  },
  {
    id: 5, label: `生成图表`,
    detail: `对比分析 → 推荐柱状图；X 轴地区，Y 轴销售额（元）。`,
    tags: [`柱状图`, `地区对比`],
  },
  {
    id: 6, label: `完成`,
    detail: `结果就绪，AI 洞察已生成。`,
    tags: [`耗时 ~2.1s`, `置信度 high`],
  },
];

const Q2_THINKING: Omit<ThinkingStep, 'status'>[] = [
  {
    id: 1, label: `理解意图`,
    detail: `识别查询类型为趋势分析，提取核心实体：时间维度（每月）、指标（销售额变化趋势）。`,
    tags: [`趋势分析`, `时间维度`],
  },
  {
    id: 2, label: `分析维度`,
    detail: `时间维度：按月粒度；业务维度：全量数据；指标：Total Amount（求和排序）。`,
    tags: [`时序聚合`, `月粒度`],
  },
  {
    id: 3, label: `生成查询`,
    detail: `从 OrderDetails 关联 Orders，按月份分组计算每月销售额。`,
    tags: [`Orders`, `OrderDetails`],
    code: {
      lang: `sql`,
      content: `SELECT
  strftime('%Y-%m', o.Order Date) AS month,
  SUM(od.Total Amount) AS Sales
FROM Orders o
JOIN OrderDetails od ON o.Order ID = od.Order ID
GROUP BY month
ORDER BY month ASC;`,
    },
  },
  {
    id: 4, label: `查询数据`,
    detail: `查询完成，返回 12 个月销售趋势数据。`,
    tags: [`12 行`, `时序数据`],
  },
  {
    id: 5, label: `生成图表`,
    detail: `时序趋势 → 推荐折线图；X 轴月份，Y 轴销售额（元）。`,
    tags: [`折线图`, `时序趋势`],
  },
  {
    id: 6, label: `完成`,
    detail: `结果就绪，AI 洞察已生成。`,
    tags: [`耗时 ~2.3s`, `置信度 high`],
  },
];

const Q3_THINKING: Omit<ThinkingStep, 'status'>[] = [
  {
    id: 1, label: `理解意图`,
    detail: `识别查询类型为占比分析，提取核心实体：维度（产品）、指标（销量占比）。`,
    tags: [`占比分析`, `产品维度`],
  },
  {
    id: 2, label: `分析维度`,
    detail: `业务维度：按 Product Name 分组；指标：Quantity（求和）计算占比。`,
    tags: [`分组汇总`, `占比计算`],
  },
  {
    id: 3, label: `生成查询`,
    detail: `从 OrderDetails 按产品分组汇总销量，计算各产品占比。`,
    tags: [`OrderDetails`],
    code: {
      lang: `sql`,
      content: `SELECT
  od.Product Name,
  SUM(od.Quantity) AS TotalQty,
  ROUND(SUM(od.Quantity) * 100.0 / (SELECT SUM(Quantity) FROM OrderDetails), 1) AS Pct
FROM OrderDetails od
GROUP BY od.Product Name
ORDER BY TotalQty DESC;`,
    },
  },
  {
    id: 4, label: `查询数据`,
    detail: `查询完成，返回各产品销量及占比数据。`,
    tags: [`5 行`, `含占比`],
  },
  {
    id: 5, label: `生成图表`,
    detail: `占比分析 → 推荐饼图；展示各产品销量占比分布。`,
    tags: [`饼图`, `占比分布`],
  },
  {
    id: 6, label: `完成`,
    detail: `结果就绪，AI 洞察已生成。`,
    tags: [`耗时 ~2.0s`, `置信度 high`],
  },
];

const Q4_THINKING: Omit<ThinkingStep, 'status'>[] = [
  {
    id: 1, label: `理解意图`,
    detail: `识别查询类型为 Top N 排名，提取核心实体：排序字段（销量）、限制（最高）。`,
    tags: [`排名分析`, `Top N`],
  },
  {
    id: 2, label: `分析维度`,
    detail: `业务维度：按 Product Name 分组；指标：Quantity（求和）；限制：取前 5 名。`,
    tags: [`分组排序`, `LIMIT`],
  },
  {
    id: 3, label: `生成查询`,
    detail: `从 OrderDetails 按产品分组汇总销量，取前 5 名。`,
    tags: [`OrderDetails`],
    code: {
      lang: `sql`,
      content: `SELECT
  od.Product Name,
  SUM(od.Quantity) AS TotalQty
FROM OrderDetails od
GROUP BY od.Product Name
ORDER BY TotalQty DESC
LIMIT 5;`,
    },
  },
  {
    id: 4, label: `查询数据`,
    detail: `查询完成，返回销量最高的 5 个产品。`,
    tags: [`5 行`, `已排序`],
  },
  {
    id: 5, label: `生成图表`,
    detail: `排名对比 → 推荐横向条形图；Y 轴产品名称，X 轴销量。`,
    tags: [`横向条形图`, `排名展示`],
  },
  {
    id: 6, label: `完成`,
    detail: `结果就绪，AI 洞察已生成。`,
    tags: [`耗时 ~1.9s`, `置信度 high`],
  },
];

const Q5_THINKING: Omit<ThinkingStep, 'status'>[] = [
  {
    id: 1, label: `理解意图`,
    detail: `识别查询类型为状态统计，提取核心实体：维度（订单状态）、指标（数量）。`,
    tags: [`状态统计`, `订单维度`],
  },
  {
    id: 2, label: `分析维度`,
    detail: `业务维度：按 Order Status 分组；指标：COUNT（订单数量）。`,
    tags: [`分组计数`, `状态分布`],
  },
  {
    id: 3, label: `生成查询`,
    detail: `从 Orders 表按订单状态分组统计数量。`,
    tags: [`Orders`],
    code: {
      lang: `sql`,
      content: `SELECT
  Order Status,
  COUNT(*) AS OrderCount
FROM Orders
GROUP BY Order Status
ORDER BY OrderCount DESC;`,
    },
  },
  {
    id: 4, label: `查询数据`,
    detail: `查询完成，返回各订单状态的数量分布。`,
    tags: [`4 行`, `状态分布`],
  },
  {
    id: 5, label: `生成图表`,
    detail: `状态对比 → 推荐柱状图；X 轴订单状态，Y 轴订单数量。`,
    tags: [`柱状图`, `状态对比`],
  },
  {
    id: 6, label: `完成`,
    detail: `结果就绪，AI 洞察已生成。`,
    tags: [`耗时 ~1.8s`, `置信度 high`],
  },
];

export const MOCK_THINKING: Record<string, Omit<ThinkingStep, 'status'>[]> = {
  q1: Q1_THINKING,
  q2: Q2_THINKING,
  q3: Q3_THINKING,
  q4: Q4_THINKING,
  q5: Q5_THINKING,
  q1_followup_mom: Q1_THINKING.map(s => s.id === 6 ? { ...s, detail: '结果就绪，AI 环比洞察已生成。', tags: ['耗时 ~1.2s', '环比分析'] } : s),
  q1_followup_linechart: Q1_THINKING.map(s => s.id === 5 ? { ...s, detail: '按用户要求切换为折线图；X 轴地区，Y 轴销售额（元）。', tags: ['折线图', '图表切换'] } : s),
  q4_followup_top3: Q4_THINKING.map(s => s.id === 6 ? { ...s, detail: '结果就绪，Top 3 排名已生成。', tags: ['耗时 ~1.5s', 'Top 3'] } : s),
};

export const MOCK_RESPONSES: Record<string, ChartData> = {
  q1: {
    type: 'bar',
    title: `各地区销售额对比`,
    insight: `华东地区销售额最高，达 842 万元，占总销售额的 32%；西北地区销售额最低，建议加大西北市场拓展力度。`,
    data: [
      { region: '华东', sales: 842 },
      { region: '华南', sales: 631 },
      { region: '华北', sales: 589 },
      { region: '西南', sales: 376 },
      { region: '西北', sales: 154 },
    ],
  },
  q2: {
    type: 'line',
    title: `每月销售趋势`,
    insight: `全年销售额呈稳步增长趋势，Q4 达到峰值 285 万元；8-11 月为销售旺季，环比增长均超过 8%。`,
    data: [
      { month: '1月', sales: 142 },
      { month: '2月', sales: 128 },
      { month: '3月', sales: 165 },
      { month: '4月', sales: 158 },
      { month: '5月', sales: 182 },
      { month: '6月', sales: 195 },
      { month: '7月', sales: 210 },
      { month: '8月', sales: 238 },
      { month: '9月', sales: 252 },
      { month: '10月', sales: 268 },
      { month: '11月', sales: 275 },
      { month: '12月', sales: 285 },
    ],
  },
  q3: {
    type: 'pie',
    title: `各产品销量占比`,
    insight: `电子产品和服装是两大主力品类，合计占比超过 65%；家居用品和食品饮料增长潜力较大。`,
    data: [
      { name: '电子产品', value: 35 },
      { name: '服装', value: 30 },
      { name: '家居用品', value: 15 },
      { name: '食品饮料', value: 12 },
      { name: '其他', value: 8 },
    ],
  },
  q4: {
    type: 'horizontalBar',
    title: `销量最高的产品 Top 5`,
    insight: `智能手机以 2,850 件的销量位居榜首，远高于其他产品；前 5 名产品占总销量的 68%，集中度较高。`,
    data: [
      { product: '智能手机', qty: 2850 },
      { product: '休闲T恤', qty: 2120 },
      { product: '蓝牙耳机', qty: 1680 },
      { product: '床上四件套', qty: 1250 },
      { product: '零食礼盒', qty: 980 },
    ],
  },
  q5: {
    type: 'bar',
    title: `各订单状态分布`,
    insight: `已完成订单占比 72%，整体履约情况良好；待发货订单占 12%，需关注物流时效；退货率控制在 3% 的合理水平。`,
    data: [
      { status: '已完成', count: 586 },
      { status: '待发货', count: 98 },
      { status: '配送中', count: 72 },
      { status: '已退款', count: 24 },
    ],
  },

  q1_followup_mom: {
    type: 'bar',
    title: '各地区销售额及环比',
    insight: '华东地区销售额 842 万元，环比增长 5.2%；西北地区 154 万元，环比增长 8.1%。',
    data: [
      { region: '华东', sales: 842, mom: 5.2 },
      { region: '华南', sales: 631, mom: 3.8 },
      { region: '华北', sales: 589, mom: 2.1 },
      { region: '西南', sales: 376, mom: 7.5 },
      { region: '西北', sales: 154, mom: 8.1 },
    ],
  },

  q1_followup_linechart: {
    type: 'line',
    title: '各地区销售额趋势',
    insight: '华东地区销售额最高，达 842 万元，占总销售额的 32%；西北地区销售额最低，建议加大西北市场拓展力度。',
    data: [
      { region: '华东', sales: 842 },
      { region: '华南', sales: 631 },
      { region: '华北', sales: 589 },
      { region: '西南', sales: 376 },
      { region: '西北', sales: 154 },
    ],
  },

  q4_followup_top3: {
    type: 'horizontalBar',
    title: '销量最高的产品 Top 3',
    insight: 'Top 3 产品集中度进一步提升，智能手机以 2,850 件领跑。',
    data: [
      { product: '智能手机', qty: 2850 },
      { product: '休闲T恤', qty: 2120 },
      { product: '蓝牙耳机', qty: 1680 },
    ],
  },
};

export const DEFAULT_RESPONSE: ChartData = {
  type: 'table',
  title: `查询结果`,
  insight: `已为您查询到相关数据，以上为本次查询的汇总结果。`,
  columns: [
    { key: 'item', label: '项目' },
    { key: 'value', label: '数值' },
  ],
  data: [
    { item: '暂无匹配数据', value: '—' },
  ],
};
