'use client';

import { SankeyData } from '@/lib/types/sankey';

interface CategoryCalloutsProps {
  data: SankeyData;
  onCategoryClick?: (groupName: string) => void;
}

export default function CategoryCallouts({ data, onCategoryClick }: CategoryCalloutsProps) {
  // Calculate totals by expense group (level 1 nodes, excluding Savings)
  const groupTotals = new Map<string, number>();
  data.nodes
    .filter(node => node.level === 1 && node.type === 'Expense' && node.name !== 'Savings')
    .forEach(node => {
      const groupTotal = data.links
        .filter(link => link.target === node.id)
        .reduce((sum, link) => sum + link.value, 0);
      groupTotals.set(node.name, groupTotal);
    });

  // Get color for group
  const getGroupColor = (groupName: string): string => {
    const colors: Record<string, string> = {
      'Bills': '#6366f1',
      'Investments': '#3b82f6',
      'Shopping': '#ec4899',
      'Food & Drink': '#8b5cf6',
      'Entertainment': '#14b8a6',
    };
    return colors[groupName] || '#64748b';
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      {Array.from(groupTotals.entries())
        .sort((a, b) => b[1] - a[1]) // Sort by amount descending
        .map(([groupName, amount]) => (
          <div
            key={groupName}
            className="p-3 rounded-lg cursor-pointer transition-all hover:scale-105"
            style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}
            onClick={() => onCategoryClick?.(groupName)}
          >
            <div className="text-xs text-zinc-400 mb-1">{groupName}</div>
            <div className="text-lg font-semibold" style={{ color: getGroupColor(groupName) }}>
              ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        ))}
    </div>
  );
}
