'use client';

import { SankeyData } from '@/lib/types/sankey';

interface FlowSummaryProps {
  totalIncome: number;
  totalSpending: number;
}

export default function FlowSummary({ totalIncome, totalSpending }: FlowSummaryProps) {
  const net = totalIncome - totalSpending;
  const savingsRate = totalIncome > 0 ? (net / totalIncome) * 100 : 0;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {/* Income */}
      <div className="p-4 rounded-lg" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
        <div className="text-sm text-zinc-400 mb-1">Income</div>
        <div className="text-2xl font-bold" style={{ color: '#10b981' }}>
          ${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      </div>

      {/* Spending */}
      <div className="p-4 rounded-lg" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
        <div className="text-sm text-zinc-400 mb-1">Spending</div>
        <div className="text-2xl font-bold" style={{ color: '#ef4444' }}>
          ${totalSpending.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      </div>

      {/* Net Savings */}
      <div className="p-4 rounded-lg" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
        <div className="text-sm text-zinc-400 mb-1">Net Savings</div>
        <div className="text-2xl font-bold" style={{ color: net >= 0 ? '#10b981' : '#ef4444' }}>
          ${net.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      </div>

      {/* Savings Rate */}
      <div className="p-4 rounded-lg" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
        <div className="text-sm text-zinc-400 mb-1">Savings Rate</div>
        <div className="text-2xl font-bold" style={{ color: savingsRate >= 0 ? '#10b981' : '#ef4444' }}>
          {savingsRate.toFixed(1)}%
        </div>
      </div>
    </div>
  );
}
