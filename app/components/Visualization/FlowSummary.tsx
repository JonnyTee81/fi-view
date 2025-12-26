'use client';

import { SankeyData } from '@/lib/types/sankey';

interface FlowSummaryProps {
  data: SankeyData;
  dateRange: { startDate: Date; endDate: Date };
}

export default function FlowSummary({ data, dateRange }: FlowSummaryProps) {
  // Calculate total income (sum of all income source nodes - level 0)
  const totalIncome = data.nodes
    .filter(node => node.level === 0 && node.type === 'Income')
    .reduce((sum, node) => sum + node.value, 0);

  // Calculate totals by expense group (level 1 nodes)
  const groupTotals = new Map<string, number>();
  data.nodes
    .filter(node => node.level === 1 && node.type === 'Expense')
    .forEach(node => {
      const groupTotal = data.links
        .filter(link => link.target === node.id)
        .reduce((sum, link) => sum + link.value, 0);
      groupTotals.set(node.name, groupTotal);
    });

  // Add Savings if not present (you mentioned it should be displayed)
  if (!groupTotals.has('Savings')) {
    groupTotals.set('Savings', 0);
  }

  // Format date range
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const periodString = `${formatDate(dateRange.startDate)} - ${formatDate(dateRange.endDate)}`;

  // Get color for group
  const getGroupColor = (groupName: string): string => {
    const colors: Record<string, string> = {
      'Bills': '#6366f1',
      'Investments': '#3b82f6',
      'Shopping': '#ec4899',
      'Food & Drink': '#8b5cf6',
      'Entertainment': '#14b8a6',
      'Savings': '#10b981',
    };
    return colors[groupName] || '#64748b';
  };

  return (
    <div className="space-y-4">
      {/* Title and subtitle */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">Your Money Flow</h2>
        <p className="text-sm text-zinc-400">For the period of {periodString}</p>
      </div>

      {/* Income callout */}
      <div className="p-4 rounded-lg" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
        <div className="text-sm text-zinc-400 mb-1">Income</div>
        <div className="text-2xl font-bold" style={{ color: '#10b981' }}>
          ${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      </div>

      {/* Group callouts */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {Array.from(groupTotals.entries())
          .sort((a, b) => b[1] - a[1]) // Sort by amount descending
          .map(([groupName, amount]) => (
            <div
              key={groupName}
              className="p-3 rounded-lg"
              style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}
            >
              <div className="text-xs text-zinc-400 mb-1">{groupName}</div>
              <div className="text-lg font-semibold" style={{ color: getGroupColor(groupName) }}>
                ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
