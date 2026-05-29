import type { ChartData, TableColumn } from '../types';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

interface ChartRendererProps {
  chart?: ChartData;
}

const CHART_COLORS = [
  'var(--primary)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
];

const PIE_COLORS = [
  'rgba(44,108,255,1)',
  'rgba(64,128,255,0.75)',
  'rgba(102,219,177,1)',
  'rgba(131,213,253,1)',
  'rgba(116,160,255,1)',
];

function DataTable({ data, columns }: { data: Record<string, string | number>[]; columns: TableColumn[] }) {
  return (
    <div data-cmp="DataTable" className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-border">
            {columns.map(col => (
              <th key={col.key} className="text-left py-2 px-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="border-b border-border last:border-0 hover:bg-accent transition-colors">
              {columns.map(col => (
                <td key={col.key} className="py-2.5 px-3 text-foreground tabular-nums">
                  {row[col.key] !== undefined ? (
                    <span className={
                      String(row[col.key]).startsWith('↑') ? 'text-emerald-600 font-medium' :
                      String(row[col.key]).startsWith('↓') ? 'text-destructive font-medium' :
                      String(row[col.key]).startsWith('+') ? 'text-emerald-600' :
                      String(row[col.key]).startsWith('-') && !String(row[col.key]).match(/^-\d/) ? 'text-destructive' :
                      ''
                    }>
                      {row[col.key]}
                    </span>
                  ) : '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ChartRenderer({ chart }: ChartRendererProps) {
  if (!chart) return null;

  const renderChart = () => {
    if (chart.type === 'table') {
      const cols = chart.columns || Object.keys(chart.data[0] || {}).map(k => ({ key: k, label: k }));
      return <DataTable data={chart.data} columns={cols} />;
    }

    if (chart.type === 'line') {
      const keys = Object.keys(chart.data[0] || {}).filter(k => typeof chart.data[0][k] === 'number');
      const xKey = Object.keys(chart.data[0] || {}).find(k => typeof chart.data[0][k] === 'string') || 'x';
      return (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chart.data} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ border: '1px solid var(--border)', borderRadius: '4px', fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {keys.map((k, i) => (
              <Line key={k} type="monotone" dataKey={k} stroke={CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={2} dot={{ r: 3 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      );
    }

    if (chart.type === 'bar') {
      const xKey = Object.keys(chart.data[0] || {}).find(k => typeof chart.data[0][k] === 'string') || 'x';
      const yKey = Object.keys(chart.data[0] || {}).find(k => typeof chart.data[0][k] === 'number') || 'y';
      return (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chart.data} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ border: '1px solid var(--border)', borderRadius: '4px', fontSize: 12 }} />
            <Bar dataKey={yKey} fill="var(--primary)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    if (chart.type === 'pie') {
      return (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={chart.data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={2}>
              {chart.data.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ border: '1px solid var(--border)', borderRadius: '4px', fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    if (chart.type === 'horizontalBar') {
      const xKey = Object.keys(chart.data[0] || {}).find(k => typeof chart.data[0][k] === 'string') || 'x';
      const yKey = Object.keys(chart.data[0] || {}).find(k => typeof chart.data[0][k] === 'number') || 'y';
      return (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chart.data} layout="vertical" margin={{ top: 4, right: 16, left: 40, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey={xKey} tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} width={44} />
            <Tooltip contentStyle={{ border: '1px solid var(--border)', borderRadius: '4px', fontSize: 12 }} />
            <Bar dataKey={yKey} fill="var(--primary)" radius={[0, 3, 3, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    return null;
  };

  return (
    <div data-cmp="ChartRenderer" className="mt-3">
      <div className="text-[15px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">{chart.title}</div>
      {renderChart()}
      <div className="mt-3 pt-3 border-t border-border flex gap-2 items-start">
        <span className="text-[15px] font-semibold text-primary mt-0.5 shrink-0">洞察</span>
        <p className="text-[15px] text-foreground leading-relaxed">{chart.insight}</p>
      </div>
    </div>
  );
}
