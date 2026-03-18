'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';

interface Props {
  transactions: Transaction[];
  categories: Category[];
  dateRange: { startDate: Date; endDate: Date };
}

interface SunburstNode {
  name: string;
  value?: number;
  children?: SunburstNode[];
  group?: string;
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

function getGroupColor(group: string, index: number): string {
  return GROUP_COLORS[group] || FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

function formatCurrency(v: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(v);
}

export default function SpendingSunburst({ transactions, categories, dateRange }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<{ name: string; value: number; percent: string; group?: string } | null>(null);
  const [dimensions, setDimensions] = useState(500);

  // Build hierarchy data from transactions
  const buildHierarchy = (): SunburstNode => {
    const categoryMap = new Map(
      categories
        .filter((c) => !c.hideFromReports && c.type === 'Expense')
        .map((c) => [c.category, c])
    );

    // group → category → total
    const groupMap = new Map<string, Map<string, number>>();

    transactions.forEach((t) => {
      if (t.date < dateRange.startDate || t.date > dateRange.endDate) return;
      const cat = categoryMap.get(t.category);
      if (!cat) return;

      const group = cat.group;
      if (!groupMap.has(group)) groupMap.set(group, new Map());
      const catMap = groupMap.get(group)!;
      catMap.set(cat.category, (catMap.get(cat.category) || 0) + Math.abs(t.amount));
    });

    const children: SunburstNode[] = [];
    groupMap.forEach((catMap, group) => {
      const catChildren: SunburstNode[] = [];
      catMap.forEach((value, category) => {
        catChildren.push({ name: category, value, group });
      });
      children.push({ name: group, children: catChildren });
    });

    return { name: 'Total Expenses', children };
  };

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0].contentRect.width;
      setDimensions(Math.min(w, 520));
    });
    ro.observe(containerRef.current);
    setDimensions(Math.min(containerRef.current.offsetWidth, 520));
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!svgRef.current) return;

    const size = dimensions;
    const radius = size / 2;

    const hierarchyData = buildHierarchy();
    const root = d3.hierarchy<SunburstNode>(hierarchyData)
      .sum((d) => d.value ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

    const totalValue = root.value ?? 1;

    // Partition layout: 3 levels (root=0, groups=1, categories=2)
    const partition = d3.partition<SunburstNode>().size([2 * Math.PI, radius]);
    partition(root);

    // Inner radius per depth
    const innerRadiusByDepth = [0, radius * 0.28, radius * 0.58];
    const outerRadiusByDepth = [radius * 0.22, radius * 0.55, radius * 0.88];

    const arc = d3.arc<d3.HierarchyRectangularNode<SunburstNode>>()
      .startAngle((d) => d.x0)
      .endAngle((d) => d.x1)
      .padAngle(0.015)
      .padRadius(radius * 0.5)
      .innerRadius((d) => innerRadiusByDepth[d.depth] ?? 0)
      .outerRadius((d) => outerRadiusByDepth[d.depth] ?? radius);

    // Build group → color index map
    const groupOrder: string[] = [];
    root.children?.forEach((g) => { groupOrder.push(g.data.name); });

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `${-size / 2} ${-size / 2} ${size} ${size}`).attr('width', size).attr('height', size);

    const g = svg.append('g');

    const descendants = root.descendants().filter((d) => d.depth > 0);

    descendants.forEach((d) => {
      const groupName = d.depth === 1 ? d.data.name : (d.data.group ?? '');
      const groupIdx = groupOrder.indexOf(groupName);
      const baseColor = getGroupColor(groupName, groupIdx);

      let fillColor = baseColor;
      if (d.depth === 2) {
        // Lighten slightly for category ring
        fillColor = d3.color(baseColor)?.brighter(0.4)?.formatHex() ?? baseColor;
      }

      const slice = g.append('path')
        .datum(d)
        .attr('d', arc as any)
        .attr('fill', fillColor)
        .attr('fill-opacity', 0.88)
        .attr('stroke', '#0f172a')
        .attr('stroke-width', 1)
        .style('cursor', 'pointer')
        .style('transition', 'fill-opacity 0.15s');

      slice
        .on('mouseenter', function () {
          d3.select(this).attr('fill-opacity', 1);
          const pct = ((d.value ?? 0) / totalValue * 100).toFixed(1);
          setHovered({
            name: d.data.name,
            value: d.value ?? 0,
            percent: `${pct}%`,
            group: d.depth === 2 ? d.data.group : undefined,
          });
        })
        .on('mouseleave', function () {
          d3.select(this).attr('fill-opacity', 0.88);
          setHovered(null);
        });
    });

    // Labels for level 1 (groups) — only if arc is large enough
    const labelArc = d3.arc<d3.HierarchyRectangularNode<SunburstNode>>()
      .startAngle((d) => d.x0)
      .endAngle((d) => d.x1)
      .innerRadius((d) => (innerRadiusByDepth[d.depth] + outerRadiusByDepth[d.depth]) / 2)
      .outerRadius((d) => (innerRadiusByDepth[d.depth] + outerRadiusByDepth[d.depth]) / 2);

    const level1Nodes = root.descendants().filter((d) => d.depth === 1) as d3.HierarchyRectangularNode<SunburstNode>[];
    level1Nodes.forEach((d) => {
      const arcSpan = d.x1 - d.x0;
      if (arcSpan < 0.18) return; // skip labels on tiny slices

      const [lx, ly] = labelArc.centroid(d as any);
      const label = d.data.name.length > 10 ? d.data.name.split(' ').slice(0, 2).join(' ') : d.data.name;

      g.append('text')
        .attr('transform', `translate(${lx},${ly})`)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('fill', 'white')
        .attr('font-size', Math.max(9, Math.min(11, arcSpan * 30)))
        .attr('font-weight', '600')
        .attr('pointer-events', 'none')
        .text(label);
    });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions, categories, dateRange, dimensions]);

  const totalExpenses = transactions
    .filter((t) => {
      if (t.date < dateRange.startDate || t.date > dateRange.endDate) return false;
      const cat = categories.find((c) => c.category === t.category);
      return cat && cat.type === 'Expense' && !cat.hideFromReports;
    })
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  return (
    <div ref={containerRef} className="flex flex-col lg:flex-row items-center gap-8">
      {/* Chart */}
      <div className="relative flex-shrink-0" style={{ width: dimensions, height: dimensions }}>
        <svg ref={svgRef} />

        {/* Center label */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
          style={{ top: 0, left: 0 }}
        >
          {hovered ? (
            <>
              <div className="text-xs text-slate-400 font-medium text-center px-4 leading-tight max-w-[120px]">
                {hovered.group && <span className="block text-slate-500">{hovered.group}</span>}
                {hovered.name}
              </div>
              <div className="text-lg font-bold text-white mt-1">{formatCurrency(hovered.value)}</div>
              <div className="text-xs text-slate-400">{hovered.percent}</div>
            </>
          ) : (
            <>
              <div className="text-xs text-slate-400 font-medium">Total Expenses</div>
              <div className="text-xl font-bold text-white mt-0.5">{formatCurrency(totalExpenses)}</div>
            </>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex-1 w-full">
        <LegendPanel transactions={transactions} categories={categories} dateRange={dateRange} totalExpenses={totalExpenses} />
      </div>
    </div>
  );
}

function LegendPanel({
  transactions,
  categories,
  dateRange,
  totalExpenses,
}: {
  transactions: Transaction[];
  categories: Category[];
  dateRange: { startDate: Date; endDate: Date };
  totalExpenses: number;
}) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const categoryMap = new Map(
    categories
      .filter((c) => !c.hideFromReports && c.type === 'Expense')
      .map((c) => [c.category, c])
  );

  // group → category → total
  const groupMap = new Map<string, Map<string, number>>();
  transactions.forEach((t) => {
    if (t.date < dateRange.startDate || t.date > dateRange.endDate) return;
    const cat = categoryMap.get(t.category);
    if (!cat) return;
    if (!groupMap.has(cat.group)) groupMap.set(cat.group, new Map());
    const cm = groupMap.get(cat.group)!;
    cm.set(cat.category, (cm.get(cat.category) || 0) + Math.abs(t.amount));
  });

  const groups = Array.from(groupMap.entries())
    .map(([group, catMap]) => ({
      group,
      total: Array.from(catMap.values()).reduce((a, b) => a + b, 0),
      categories: Array.from(catMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value),
    }))
    .sort((a, b) => b.total - a.total);

  const groupOrder = groups.map((g) => g.group);

  const toggle = (group: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(group) ? next.delete(group) : next.add(group);
      return next;
    });
  };

  return (
    <div className="space-y-1 max-h-[460px] overflow-y-auto pr-1">
      {groups.map(({ group, total, categories: cats }, i) => {
        const color = getGroupColor(group, groupOrder.indexOf(group));
        const pct = totalExpenses > 0 ? (total / totalExpenses * 100).toFixed(1) : '0.0';
        const isOpen = expanded.has(group);

        return (
          <div key={group}>
            <button
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-800/50 transition-colors text-left group"
              onClick={() => toggle(group)}
            >
              <span
                className="w-3 h-3 rounded-sm flex-shrink-0"
                style={{ backgroundColor: color }}
              />
              <span className="flex-1 text-sm font-medium text-slate-200">{group}</span>
              <span className="text-xs text-slate-400 font-mono">{pct}%</span>
              <span className="text-sm font-semibold text-white font-mono">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(total)}
              </span>
              <span className="text-slate-500 text-xs ml-1">{isOpen ? '▲' : '▼'}</span>
            </button>

            {isOpen && (
              <div className="ml-6 mb-1 space-y-0.5">
                {cats.map(({ name, value }) => {
                  const catColor = d3.color(color)?.brighter(0.4)?.formatHex() ?? color;
                  const catPct = totalExpenses > 0 ? (value / totalExpenses * 100).toFixed(1) : '0.0';
                  return (
                    <div key={name} className="flex items-center gap-3 px-3 py-1.5 rounded-md">
                      <span
                        className="w-2 h-2 rounded-sm flex-shrink-0"
                        style={{ backgroundColor: catColor }}
                      />
                      <span className="flex-1 text-xs text-slate-400">{name}</span>
                      <span className="text-xs text-slate-500 font-mono">{catPct}%</span>
                      <span className="text-xs font-medium text-slate-300 font-mono">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
