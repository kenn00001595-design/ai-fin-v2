import type { ParsedIntent, ChartType } from './types.js';

/**
 * 检测用户查询意图
 *
 * **Coze 替换说明：**
 * 当前实现为基于关键词的 Mock 意图检测。Coze 应将其替换为 LLM 调用。
 *
 * **Coze LLM Prompt 模板建议：**
 * ```
 * 你是一个电商数据分析助手。根据用户的自然语言查询，分析并返回意图类型。
 *
 * 数据库包含以下表：
 * - orders: OrderID, OrderDate, CustomerID, CustomerName, Region, PaymentMethod, OrderStatus
 * - order_details: OrderID, ProductID, ProductName, Quantity, UnitPrice, Discount, TotalAmount
 * - sales_targets: Month, Year, Region, SalesPerson, TargetAmount
 *
 * 可能的意图类型: comparison(对比), trend(趋势), proportion(占比), ranking(排名), value(数值), unknown(未知)
 * 可能的维度: region(地区), product(产品), time(时间), status(订单状态)
 * 可能的指标: sales(销售额), quantity(销量), count(数量/计数)
 *
 * 用户查询: "{query}"
 *
 * 返回 JSON: {"intentType": "...", "dimensions": [...], "metrics": [...], "timeRange": {...}}
 * ```
 */
export async function detectIntent(query: string): Promise<ParsedIntent> {
  // TODO: Coze — 替换此Mock实现为真实LLM调用

  const q = query.toLowerCase();

  let intentType: ParsedIntent['intentType'] = 'unknown';
  const dimensions: string[] = [];
  const metrics: string[] = [];

  if (q.includes('趋势') || q.includes('变化') || q.includes('月') || q.includes('走势')) {
    intentType = 'trend';
  } else if (q.includes('占比') || q.includes('比例') || q.includes('饼') || q.includes('分布')) {
    intentType = 'proportion';
  } else if (q.includes('排名') || q.includes('最高') || q.includes('最低') || q.includes('前') || q.includes('top')) {
    intentType = 'ranking';
  } else if (q.includes('各大') || q.includes('哪个') || q.includes('多少') || q.includes('状态') || q.includes('各') || q.includes('对比') || q.includes('比较')) {
    intentType = 'comparison';
  } else if (q.includes('多少') || q.includes('是什么') || q.includes('汇总')) {
    intentType = 'value';
  }

  if (q.includes('地区') || q.includes('区域') || q.includes('各大区')) {
    dimensions.push('region');
  }
  if (q.includes('产品') || q.includes('商品') || q.includes('品类')) {
    dimensions.push('product');
  }
  if (q.includes('时间') || q.includes('月') || q.includes('年') || q.includes('趋势') || q.includes('走势')) {
    dimensions.push('time');
  }
  if (q.includes('状态') || q.includes('订单状态')) {
    dimensions.push('status');
  }

  if (q.includes('销售额') || q.includes('金额') || q.includes('营收') || q.includes('收入')) {
    metrics.push('sales');
  }
  if (q.includes('销量') || q.includes('数量') || q.includes('件数')) {
    metrics.push('quantity');
  }
  if (q.includes('状态') || q.includes('有多少') || q.includes('分布')) {
    metrics.push('count');
  }

  if (dimensions.length === 0) {
    dimensions.push('region');
  }
  if (metrics.length === 0) {
    if (intentType === 'comparison') {
      metrics.push('sales');
    } else if (intentType === 'proportion' || intentType === 'ranking') {
      metrics.push('quantity');
    } else {
      metrics.push('count');
    }
  }

  return { intentType, dimensions, metrics };
}

/**
 * 将意图转换为 SQL 查询
 *
 * **Coze 替换说明：**
 * 当前实现为基于意图类型+维度的模板 SQL 生成。Coze 应将其替换为 LLM Text-to-SQL。
 *
 * **Coze LLM Prompt 模板建议：**
 * ```
 * 你是一个 SQL 专家。根据以下数据库 Schema 和用户意图，生成一条 SQLite 兼容的 SELECT 查询。
 *
 * 数据库 Schema:
 * - orders(OrderID TEXT PK, OrderDate TEXT, CustomerID TEXT, CustomerName TEXT, Region TEXT, PaymentMethod TEXT, OrderStatus TEXT)
 * - order_details(OrderID TEXT, ProductID TEXT, ProductName TEXT, Quantity INTEGER, UnitPrice REAL, Discount REAL, TotalAmount REAL, FOREIGN KEY OrderID REFERENCES orders)
 * - sales_targets(Month TEXT, Year INTEGER, Region TEXT, SalesPerson TEXT, TargetAmount REAL)
 *
 * 意图信息: {parsed}
 *
 * 要求:
 * - 只返回纯 SQL 语句，不要包含 markdown 代码块标记
 * - 使用 JOIN 关联 orders 和 order_details（ON o.OrderID = od.OrderID）
 * - 列名使用中文别名
 * - 对于趋势查询，使用 substr(OrderDate, 1, 7) 提取年月
 * ```
 */
export async function textToSql(parsed: ParsedIntent): Promise<string> {
  // TODO: Coze — 替换此Mock实现为真实LLM调用

  const { intentType, dimensions } = parsed;
  const dim = dimensions[0] || 'region';

  // comparison + region → 按地区分组销售额
  if (intentType === 'comparison' && dim === 'region') {
    return `SELECT o.Region AS 地区, ROUND(SUM(od.TotalAmount), 2) AS 销售额
FROM orders o
JOIN order_details od ON o.OrderID = od.OrderID
GROUP BY o.Region
ORDER BY 销售额 DESC`;
  }

  // trend + time → 按月分组销售额趋势
  if (intentType === 'trend' && dim === 'time') {
    return `SELECT substr(o.OrderDate, 1, 7) AS 月份, ROUND(SUM(od.TotalAmount), 2) AS 销售额
FROM orders o
JOIN order_details od ON o.OrderID = od.OrderID
GROUP BY 月份
ORDER BY 月份 ASC`;
  }

  // proportion + product → 按产品分组销量
  if (intentType === 'proportion' && dim === 'product') {
    return `SELECT od.ProductName AS 产品, SUM(od.Quantity) AS 销量
FROM order_details od
GROUP BY od.ProductName
ORDER BY 销量 DESC`;
  }

  // ranking + product → 按产品分组销量 Top N
  if (intentType === 'ranking' && dim === 'product') {
    return `SELECT od.ProductName AS 产品, SUM(od.Quantity) AS 销量
FROM order_details od
GROUP BY od.ProductName
ORDER BY 销量 DESC
LIMIT 5`;
  }

  // comparison + status → 按订单状态计数
  if ((intentType === 'comparison' || intentType === 'value') && dim === 'status') {
    return `SELECT o.OrderStatus AS 订单状态, COUNT(*) AS 订单数量
FROM orders o
GROUP BY o.OrderStatus
ORDER BY 订单数量 DESC`;
  }

  // 安全回退：返回区域销售额
  return `SELECT o.Region AS 地区, ROUND(SUM(od.TotalAmount), 2) AS 销售额
FROM orders o
JOIN order_details od ON o.OrderID = od.OrderID
GROUP BY o.Region
ORDER BY 销售额 DESC`;
}

/**
 * 根据意图类型推荐图表类型
 *
 * 纯规则引擎，无需 LLM。Coze 可直接使用此实现，也可用 LLM 增强建议。
 *
 * 规则:
 * - trend(趋势) → line(折线图)
 * - comparison(对比) → bar(柱状图)
 * - proportion(占比) → pie(饼图)
 * - ranking(排名) → horizontalBar(横向条形图)
 * - value / unknown / 默认 → table(表格)
 */
export function recommendChart(intentType: string, _data: Record<string, string | number>[]): ChartType {
  switch (intentType) {
    case 'trend':
      return 'line';
    case 'comparison':
      return 'bar';
    case 'proportion':
      return 'pie';
    case 'ranking':
      return 'horizontalBar';
    case 'value':
    default:
      return 'table';
  }
}

/**
 * 根据查询数据和意图类型生成数据洞察
 *
 * **Coze 替换说明：**
 * 当前实现为基于模板的中文洞察生成。Coze 应将其替换为 LLM 洞察生成。
 *
 * **Coze LLM Prompt 模板建议：**
 * ```
 * 你是一个电商数据分析师。根据以下查询结果数据生成 2-3 句中文业务洞察。
 *
 * 意图类型: {intentType}
 * 查询结果摘要: {dataSummary}
 *
 * 要求:
 * - 用中文回答，语气专业且有洞察力
 * - 指出关键发现（最大值、最小值、趋势方向等）
 * - 给出可操作的建议
 * - 控制在 2-3 句话
 * ```
 */
export async function generateInsight(data: Record<string, string | number>[], intentType: string): Promise<string> {
  // TODO: Coze — 替换此Mock实现为真实LLM调用

  if (!data || data.length === 0) {
    return '暂无数据可供分析，请尝试调整查询条件。';
  }

  const keys = Object.keys(data[0]);
  const dimKey = keys[0];
  const metricKey = keys[1] || keys[0];
  const n = data.length;

  if (intentType === 'comparison') {
    const maxRow = data.reduce((a, b) => (+a[metricKey] > +b[metricKey] ? a : b));
    const minRow = data.reduce((a, b) => (+a[metricKey] < +b[metricKey] ? a : b));
    const maxVal = Number(maxRow[metricKey]).toLocaleString('zh-CN');
    const minVal = Number(minRow[metricKey]).toLocaleString('zh-CN');
    return `共查询到 ${n} 个${dimKey}的${metricKey}数据。${maxRow[dimKey]}最高，达${maxVal}；${minRow[dimKey]}最低，为${minVal}。`;
  }

  if (intentType === 'trend') {
    const firstRow = data[0];
    const lastRow = data[n - 1];
    const firstVal = Number(firstRow[metricKey]);
    const lastVal = Number(lastRow[metricKey]);
    const direction = lastVal >= firstVal ? '上升' : '下降';
    const changePct = firstVal > 0 ? Math.abs(((lastVal - firstVal) / firstVal) * 100).toFixed(1) : '0';
    return `共 ${n} 个月数据。${firstRow[dimKey]}${metricKey}为${firstVal.toLocaleString('zh-CN')}，${lastRow[dimKey]}达到${lastVal.toLocaleString('zh-CN')}，整体呈${direction}趋势，变化幅度约${changePct}%。`;
  }

  if (intentType === 'proportion') {
    const total = data.reduce((sum, row) => sum + Number(row[metricKey]), 0);
    const top1 = data[0];
    const top2 = data.length > 1 ? data[1] : null;
    const pct1 = ((+top1[metricKey] / total) * 100).toFixed(1);
    const top2Info = top2 ? `，${top2[dimKey]}次之（${((+top2[metricKey] / total) * 100).toFixed(1)}%）` : '';
    return `共 ${n} 个品类。${top1[dimKey]}占比最高（${pct1}%）${top2Info}。`;
  }

  if (intentType === 'ranking') {
    const top1 = data[0];
    const top2 = data.length > 1 ? data[1] : null;
    const ratio = top2 && +top2[metricKey] > 0 ? (((+top1[metricKey] - +top2[metricKey]) / +top2[metricKey]) * 100).toFixed(0) : '0';
    return `TOP ${n}。${top1[dimKey]}以${Number(top1[metricKey]).toLocaleString('zh-CN')}居于首位${top2 ? `，领先第二名${top2[dimKey]}约${ratio}%` : ''}。`;
  }

  return `共查询到 ${n} 条记录，涉及${dimKey}和${metricKey}维度。`;
}
