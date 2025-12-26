'use client';

import { SankeyData } from '@/lib/types/sankey';

interface FlowSummaryProps {
  totalIncome: number;
  totalSpending: number;
}

export default function FlowSummary({ totalIncome, totalSpending }: FlowSummaryProps) {
  const net = totalIncome - totalSpending;

  return (
    <div className="flex items-center gap-6">
      {/* Income */}
      <div className="flex-1 p-4 rounded-lg" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
        <div className="text-sm text-zinc-400 mb-1">Income</div>
        <div className="text-2xl font-bold" style={{ color: '#10b981' }}>
          ${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      </div>

      {/* Spending */}
      <div className="flex-1 p-4 rounded-lg" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
        <div className="text-sm text-zinc-400 mb-1">Spending</div>
        <div className="text-2xl font-bold" style={{ color: '#ef4444' }}>
          ${totalSpending.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      </div>

      {/* Net Savings */}
      <div className="flex-1 p-4 rounded-lg" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
        <div className="text-sm text-zinc-400 mb-1">Net Savings</div>
        <div className="text-2xl font-bold" style={{ color: net >= 0 ? '#10b981' : '#ef4444' }}>
          ${net.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      </div>
    </div>
  );
}
