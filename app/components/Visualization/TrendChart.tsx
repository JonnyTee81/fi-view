'use client';

import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { TrendDataPoint, TrendGranularity } from '@/hooks/useTrendData';

interface Props {
  data: TrendDataPoint[];
  groups: string[];
  granularity: TrendGranularity;
  onGranularityChange: (g: TrendGranularity) => void;
  onBarClick?: (period: { startDate: Date; endDate: Date }) => void;
}

const GROUP_COLORS: Record<string, string> = {
  'Bills': '#6366f1',
  'Investments': '#3b82f6',
  'Shopping': '#ec4899',
  'Food & Drink': '#8b5cf6',
  'Entertainment': '#14b8a6',
  'Auto & Transport': '#f97316',
  'Health & Wellness': '#10b981',
  'Travel': '#06b6d4',
  'Education': '#eab308',
  'Gifts & Donations': '#f43f5e',
};

const FALLBACK_COLORS = [
  '#6366f1', '#3b82f6', '#ec4899', '#8b5cf6', '#14b8a6',
  '#f97316', '#10b981', '#06b6d4', '#eab308', '#f43f5e',
  '#a855f7', '#84cc16', '#fb923c', '#c084fc', '#2dd4bf',
];

function groupColor(group: string, index: number): string {
  return GROUP_COLORS[group] || FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

const formatCurrency = (v: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);

export default function TrendChart({ data, groups, granularity, onGranularityChange, onBarClick }: Props) {
  const [activePeriod, setActivePeriod] = useState<string | null>(null);

  const handleClick = (entry: any) => {
    if (!entry || !onBarClick) return;
    const point = data.find((d) => d.period === entry.activeLabel);
    if (point) {
      setActivePeriod(point.period);
      onBarClick({ startDate: point.startDate, endDate: point.endDate });
    }
  };

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500">
        No spending data for this period.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Granularity selector */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">Click a bar to filter transactions to that period</p>
        <div className="flex rounded-lg bg-slate-800/50 border border-slate-700/50 p-1 gap-1">
          {(['week', 'month', 'quarter'] as TrendGranularity[]).map((g) => (
            <button
              key={g}
              onClick={() => onGranularityChange(g)}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors capitalize ${
                granularity === g ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {g === 'week' ? 'Weekly' : g === 'month' ? 'Monthly' : 'Quarterly'}
            </button>
          ))}
          {activePeriod && (
            <button
              onClick={() => { setActivePeriod(null); onBarClick?.({ startDate: new Date(0), endDate: new Date(8640000000000000) }); }}
              className="px-3 py-1 rounded-md text-sm text-slate-400 hover:text-white transition-colors"
              title="Clear period filter"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} onClick={handleClick} style={{ cursor: onBarClick ? 'pointer' : 'default' }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
            <XAxis
              dataKey="period"
              stroke="#64748b"
              style={{ fontSize: '11px' }}
              tick={{ fill: '#94a3b8' }}
            />
            <YAxis
              tickFormatter={formatCurrency}
              stroke="#64748b"
              style={{ fontSize: '11px' }}
              tick={{ fill: '#94a3b8' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelStyle={{ color: '#e2e8f0', fontWeight: 600 }}
              formatter={(value: number | undefined, name: string | undefined) => [formatCurrency(value ?? 0), name ?? '']}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
              iconType="square"
              iconSize={10}
            />
            {groups.map((group, i) => (
              <Bar key={group} dataKey={group} stackId="spending" fill={groupColor(group, i)} name={group}>
                {data.map((entry) => (
                  <Cell
                    key={entry.period}
                    opacity={activePeriod && activePeriod !== entry.period ? 0.4 : 1}
                  />
                ))}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
