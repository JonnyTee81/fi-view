import { useMemo } from 'react';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';

export type TrendGranularity = 'week' | 'month' | 'quarter';

export interface TrendDataPoint {
  period: string;       // Display label (e.g. "Jan 2026")
  startDate: Date;
  endDate: Date;
  [group: string]: number | string | Date; // dynamic group totals
}

function getPeriodKey(date: Date, granularity: TrendGranularity): string {
  if (granularity === 'month') {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }
  if (granularity === 'quarter') {
    const q = Math.floor(date.getMonth() / 3) + 1;
    return `${date.getFullYear()}-Q${q}`;
  }
  // week: ISO week
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  const weekNum = 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7);
  return `${d.getFullYear()}-W${String(weekNum).padStart(2, '0')}`;
}

function getPeriodLabel(key: string, granularity: TrendGranularity): string {
  if (granularity === 'month') {
    const [year, month] = key.split('-').map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }
  if (granularity === 'quarter') {
    return key.replace('-', ' ');
  }
  return key; // week: YYYY-Www
}

function getPeriodBounds(key: string, granularity: TrendGranularity): { startDate: Date; endDate: Date } {
  if (granularity === 'month') {
    const [year, month] = key.split('-').map(Number);
    return {
      startDate: new Date(year, month - 1, 1, 0, 0, 0, 0),
      endDate: new Date(year, month, 0, 23, 59, 59, 999),
    };
  }
  if (granularity === 'quarter') {
    const [yearStr, qStr] = key.split('-');
    const year = Number(yearStr);
    const q = Number(qStr.replace('Q', '')) - 1;
    return {
      startDate: new Date(year, q * 3, 1, 0, 0, 0, 0),
      endDate: new Date(year, q * 3 + 3, 0, 23, 59, 59, 999),
    };
  }
  // week
  const [yearStr, weekStr] = key.split('-W');
  const year = Number(yearStr);
  const week = Number(weekStr);
  const jan4 = new Date(year, 0, 4);
  const startOfWeek = new Date(jan4.getTime() + (week - 1) * 7 * 86400000);
  startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7));
  startOfWeek.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(startOfWeek.getTime() + 6 * 86400000);
  endOfWeek.setHours(23, 59, 59, 999);
  return { startDate: startOfWeek, endDate: endOfWeek };
}

export function useTrendData(
  transactions: Transaction[],
  categories: Category[],
  dateRange: { startDate: Date; endDate: Date },
  granularity: TrendGranularity
) {
  return useMemo(() => {
    const categoryMap = new Map(
      categories
        .filter((c) => !c.hideFromReports && c.type !== 'Transfer')
        .map((c) => [c.category, c])
    );

    // periodKey → groupName → total
    const buckets = new Map<string, Map<string, number>>();
    const allGroups = new Set<string>();

    transactions.forEach((t) => {
      if (t.date < dateRange.startDate || t.date > dateRange.endDate) return;
      const cat = categoryMap.get(t.category);
      if (!cat || cat.type === 'Income') return; // expenses only

      const key = getPeriodKey(t.date, granularity);
      if (!buckets.has(key)) buckets.set(key, new Map());
      const bucket = buckets.get(key)!;
      const group = cat.group;
      allGroups.add(group);
      bucket.set(group, (bucket.get(group) || 0) + Math.abs(t.amount));
    });

    const sortedKeys = Array.from(buckets.keys()).sort();
    const groups = Array.from(allGroups).sort();

    const data: TrendDataPoint[] = sortedKeys.map((key) => {
      const bucket = buckets.get(key)!;
      const bounds = getPeriodBounds(key, granularity);
      const point: TrendDataPoint = {
        period: getPeriodLabel(key, granularity),
        startDate: bounds.startDate,
        endDate: bounds.endDate,
      };
      groups.forEach((g) => {
        point[g] = bucket.get(g) || 0;
      });
      return point;
    });

    return { data, groups };
  }, [transactions, categories, dateRange, granularity]);
}
