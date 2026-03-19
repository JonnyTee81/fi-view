'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';
import CategoryExcludeDropdown from '@/app/components/Controls/CategoryExcludeDropdown';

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

interface SliceInfo {
  name: string;
  value: number;
  percent: string;
  group?: string;
  depth: number;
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
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);
}

// Key used to identify a slice — group name for depth-1, category name for depth-2
function sliceKey(name: string, depth: number, group?: string) {
  return depth === 1 ? `g:${name}` : `c:${group}:${name}`;
}

export default function SpendingSunburst({ transactions, categories, dateRange }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState(500);
  const [showCategories, setShowCategories] = useState(true);
  const [excludedGroups, setExcludedGroups] = useState<Set<string>>(new Set());

  // Separate hover/select state — hover is ephemeral, select persists on click
  const [hovered, setHovered] = useState<SliceInfo | null>(null);
  const [selected, setSelected] = useState<SliceInfo | null>(null);

  // Refs so D3 handlers always see current values without stale closures
  const selectedKeyRef = useRef<string | null>(null);
  const pathMapRef = useRef<Map<string, SVGPathElement>>(new Map());

  // Sync selected key ref whenever selected changes
  useEffect(() => {
    selectedKeyRef.current = selected
      ? sliceKey(selected.name, selected.depth, selected.group)
      : null;
    applyOpacities();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  function applyOpacities() {
    const selKey = selectedKeyRef.current;
    pathMapRef.current.forEach((el, key) => {
      if (!selKey) {
        el.setAttribute('fill-opacity', '0.88');
      } else {
        // Highlight selected; dim others. For a group selection, keep its category children lit too.
        const isSelected = key === selKey;
        const isChild = selKey.startsWith('g:') && key.startsWith(`c:${selKey.slice(2)}:`);
        el.setAttribute('fill-opacity', isSelected || isChild ? '1' : '0.2');
      }
    });
  }

  // Build hierarchy
  function buildHierarchy(): SunburstNode {
    const categoryMap = new Map(
      categories
        .filter((c) => !c.hideFromReports && c.type === 'Expense')
        .map((c) => [c.category, c])
    );
    const groupMap = new Map<string, Map<string, number>>();
    transactions.forEach((t) => {
      if (t.date < dateRange.startDate || t.date > dateRange.endDate) return;
      const cat = categoryMap.get(t.category);
      if (!cat) return;
      if (excludedGroups.has(cat.group)) return;
      if (!groupMap.has(cat.group)) groupMap.set(cat.group, new Map());
      const cm = groupMap.get(cat.group)!;
      cm.set(cat.category, (cm.get(cat.category) || 0) + Math.abs(t.amount));
    });
    const children: SunburstNode[] = [];
    groupMap.forEach((catMap, group) => {
      const catChildren: SunburstNode[] = [];
      catMap.forEach((value, category) => catChildren.push({ name: category, value, group }));
      children.push({ name: group, children: catChildren });
    });
    return { name: 'Total Expenses', children };
  }

  // Responsive sizing
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      setDimensions(Math.min(entries[0].contentRect.width, 520));
    });
    ro.observe(containerRef.current);
    setDimensions(Math.min(containerRef.current.offsetWidth, 520));
    return () => ro.disconnect();
  }, []);

  // D3 draw — re-runs on data/dimension/showCategories changes
  useEffect(() => {
    if (!svgRef.current) return;

    pathMapRef.current.clear();

    const size = dimensions;
    const radius = size / 2;

    const root = d3.hierarchy<SunburstNode>(buildHierarchy())
      .sum((d) => d.value ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

    const totalValue = root.value ?? 1;

    d3.partition<SunburstNode>().size([2 * Math.PI, radius])(root);

    // Radii: when categories hidden, depth-1 ring expands to full outer edge
    const innerR = [0, radius * 0.28, radius * 0.58];
    const outerR = showCategories
      ? [radius * 0.22, radius * 0.55, radius * 0.88]
      : [radius * 0.22, radius * 0.88, radius * 0.88];

    const arc = d3.arc<d3.HierarchyRectangularNode<SunburstNode>>()
      .startAngle((d) => d.x0)
      .endAngle((d) => d.x1)
      .padAngle(0.015)
      .padRadius(radius * 0.5)
      .innerRadius((d) => innerR[d.depth] ?? 0)
      .outerRadius((d) => outerR[d.depth] ?? radius);

    const groupOrder: string[] = [];
    root.children?.forEach((g) => groupOrder.push(g.data.name));

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `${-size / 2} ${-size / 2} ${size} ${size}`).attr('width', size).attr('height', size);

    const g = svg.append('g');

    const descendants = root.descendants().filter((d) => {
      if (d.depth === 0) return false;
      if (d.depth === 2 && !showCategories) return false;
      return true;
    });

    descendants.forEach((d) => {
      const groupName = d.depth === 1 ? d.data.name : (d.data.group ?? '');
      const groupIdx = groupOrder.indexOf(groupName);
      const baseColor = getGroupColor(groupName, groupIdx);
      const fillColor = d.depth === 2
        ? (d3.color(baseColor)?.brighter(0.4)?.formatHex() ?? baseColor)
        : baseColor;

      const key = sliceKey(d.data.name, d.depth, d.data.group);

      const path = g.append('path')
        .datum(d)
        .attr('d', arc as any)
        .attr('fill', fillColor)
        .attr('fill-opacity', 0.88)
        .attr('stroke', '#0f172a')
        .attr('stroke-width', 1)
        .style('cursor', 'pointer')
        .style('transition', 'fill-opacity 0.15s')
        .node()!;

      pathMapRef.current.set(key, path);

      const info: SliceInfo = {
        name: d.data.name,
        value: d.value ?? 0,
        percent: `${((d.value ?? 0) / totalValue * 100).toFixed(1)}%`,
        group: d.depth === 2 ? d.data.group : undefined,
        depth: d.depth,
      };

      d3.select(path)
        .on('mouseenter', () => setHovered(info))
        .on('mouseleave', () => setHovered(null))
        .on('click', (event) => {
          event.stopPropagation();
          setSelected((prev) => {
            const prevKey = prev ? sliceKey(prev.name, prev.depth, prev.group) : null;
            return prevKey === key ? null : info;
          });
        });
    });

    // Labels for depth-1 groups
    const labelArc = d3.arc<d3.HierarchyRectangularNode<SunburstNode>>()
      .startAngle((d) => d.x0)
      .endAngle((d) => d.x1)
      .innerRadius((d) => (innerR[d.depth] + outerR[d.depth]) / 2)
      .outerRadius((d) => (innerR[d.depth] + outerR[d.depth]) / 2);

    (root.descendants().filter((d) => d.depth === 1) as d3.HierarchyRectangularNode<SunburstNode>[])
      .forEach((d) => {
        if (d.x1 - d.x0 < 0.18) return;
        const [lx, ly] = labelArc.centroid(d as any);
        const label = d.data.name.length > 10 ? d.data.name.split(' ').slice(0, 2).join(' ') : d.data.name;
        g.append('text')
          .attr('transform', `translate(${lx},${ly})`)
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'middle')
          .attr('fill', 'white')
          .attr('font-size', Math.max(9, Math.min(11, (d.x1 - d.x0) * 30)))
          .attr('font-weight', '600')
          .attr('pointer-events', 'none')
          .text(label);
      });

    // Click on SVG background clears selection
    svg.on('click', () => setSelected(null));

    // Re-apply current selection opacities after redraw
    applyOpacities();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions, categories, dateRange, dimensions, showCategories, excludedGroups]);

  const totalExpenses = transactions
    .filter((t) => {
      if (t.date < dateRange.startDate || t.date > dateRange.endDate) return false;
      const cat = categories.find((c) => c.category === t.category);
      return cat && cat.type === 'Expense' && !cat.hideFromReports && !excludedGroups.has(cat.group);
    })
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  // Center label priority: hover > selected > total
  const centerInfo = hovered ?? selected;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showCategories}
            onChange={(e) => {
              setShowCategories(e.target.checked);
              if (!e.target.checked) setSelected(null);
            }}
            className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-teal-500 focus:ring-teal-500 focus:ring-offset-slate-900"
          />
          <span className="text-sm text-slate-300">Show Categories</span>
        </label>
        <CategoryExcludeDropdown
          categories={categories}
          excluded={excludedGroups}
          onChange={(next) => {
            setExcludedGroups(next);
            setSelected(null);
          }}
        />
      </div>

      <div ref={containerRef} className="flex flex-col lg:flex-row items-center gap-8">
        {/* Chart */}
        <div className="relative flex-shrink-0" style={{ width: dimensions, height: dimensions }}>
          <svg ref={svgRef} />

          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            {centerInfo ? (
              <>
                <div className="text-xs text-slate-400 font-medium text-center px-4 leading-tight max-w-[120px]">
                  {centerInfo.group && <span className="block text-slate-500">{centerInfo.group}</span>}
                  {centerInfo.name}
                </div>
                <div className="text-lg font-bold text-white mt-1">{formatCurrency(centerInfo.value)}</div>
                <div className="text-xs text-slate-400">{centerInfo.percent}</div>
                {selected && !hovered && (
                  <div className="text-xs text-slate-600 mt-1">click to deselect</div>
                )}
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
          <LegendPanel
            transactions={transactions}
            categories={categories}
            dateRange={dateRange}
            totalExpenses={totalExpenses}
            showCategories={showCategories}
            excludedGroups={excludedGroups}
            selected={selected}
            onSelect={setSelected}
          />
        </div>
      </div>
    </div>
  );
}

function LegendPanel({
  transactions,
  categories,
  dateRange,
  totalExpenses,
  showCategories,
  excludedGroups,
  selected,
  onSelect,
}: {
  transactions: Transaction[];
  categories: Category[];
  dateRange: { startDate: Date; endDate: Date };
  totalExpenses: number;
  showCategories: boolean;
  excludedGroups: Set<string>;
  selected: SliceInfo | null;
  onSelect: (s: SliceInfo | null) => void;
}) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const categoryMap = new Map(
    categories
      .filter((c) => !c.hideFromReports && c.type === 'Expense')
      .map((c) => [c.category, c])
  );

  const groupMap = new Map<string, Map<string, number>>();
  transactions.forEach((t) => {
    if (t.date < dateRange.startDate || t.date > dateRange.endDate) return;
    const cat = categoryMap.get(t.category);
    if (!cat) return;
    if (excludedGroups.has(cat.group)) return;
    if (!groupMap.has(cat.group)) groupMap.set(cat.group, new Map());
    const cm = groupMap.get(cat.group)!;
    cm.set(cat.category, (cm.get(cat.category) || 0) + Math.abs(t.amount));
  });

  const groups = Array.from(groupMap.entries())
    .map(([group, catMap]) => ({
      group,
      total: Array.from(catMap.values()).reduce((a, b) => a + b, 0),
      cats: Array.from(catMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value),
    }))
    .sort((a, b) => b.total - a.total);

  const groupOrder = groups.map((g) => g.group);

  const toggleExpand = (group: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(group) ? next.delete(group) : next.add(group);
      return next;
    });
  };

  const handleGroupClick = (group: string, total: number) => {
    const info: SliceInfo = {
      name: group,
      value: total,
      percent: `${(total / totalExpenses * 100).toFixed(1)}%`,
      depth: 1,
    };
    const key = sliceKey(group, 1);
    const selKey = selected ? sliceKey(selected.name, selected.depth, selected.group) : null;
    onSelect(selKey === key ? null : info);
  };

  const handleCategoryClick = (name: string, value: number, group: string) => {
    const info: SliceInfo = {
      name,
      value,
      percent: `${(value / totalExpenses * 100).toFixed(1)}%`,
      group,
      depth: 2,
    };
    const key = sliceKey(name, 2, group);
    const selKey = selected ? sliceKey(selected.name, selected.depth, selected.group) : null;
    onSelect(selKey === key ? null : info);
  };

  return (
    <div className="space-y-1 max-h-[460px] overflow-y-auto pr-1">
      {groups.map(({ group, total, cats }) => {
        const color = getGroupColor(group, groupOrder.indexOf(group));
        const pct = totalExpenses > 0 ? (total / totalExpenses * 100).toFixed(1) : '0.0';
        const isOpen = expanded.has(group);
        const groupKey = sliceKey(group, 1);
        const selKey = selected ? sliceKey(selected.name, selected.depth, selected.group) : null;
        const isGroupSelected = selKey === groupKey;
        const isGroupChildSelected = selKey?.startsWith(`c:${group}:`);
        const isHighlighted = isGroupSelected || !!isGroupChildSelected;

        return (
          <div key={group}>
            <div className="flex items-center">
              <button
                className={`flex-1 flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left ${
                  isHighlighted
                    ? 'bg-slate-700/60 ring-1 ring-slate-600'
                    : 'hover:bg-slate-800/50'
                }`}
                onClick={() => handleGroupClick(group, total)}
              >
                <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: color }} />
                <span className={`flex-1 text-sm font-medium ${isHighlighted ? 'text-white' : 'text-slate-200'}`}>{group}</span>
                <span className="text-xs text-slate-400 font-mono">{pct}%</span>
                <span className={`text-sm font-semibold font-mono ${isHighlighted ? 'text-white' : 'text-white'}`}>
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(total)}
                </span>
              </button>
              {showCategories && (
                <button
                  className="p-2 text-slate-500 hover:text-slate-300 transition-colors"
                  onClick={() => toggleExpand(group)}
                >
                  {isOpen ? '▲' : '▼'}
                </button>
              )}
            </div>

            {showCategories && isOpen && (
              <div className="ml-6 mb-1 space-y-0.5">
                {cats.map(({ name, value }) => {
                  const catColor = d3.color(color)?.brighter(0.4)?.formatHex() ?? color;
                  const catPct = totalExpenses > 0 ? (value / totalExpenses * 100).toFixed(1) : '0.0';
                  const catKey = sliceKey(name, 2, group);
                  const isCatSelected = selKey === catKey;
                  return (
                    <button
                      key={name}
                      className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md transition-colors text-left ${
                        isCatSelected ? 'bg-slate-700/60 ring-1 ring-slate-600' : 'hover:bg-slate-800/40'
                      }`}
                      onClick={() => handleCategoryClick(name, value, group)}
                    >
                      <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ backgroundColor: catColor }} />
                      <span className={`flex-1 text-xs ${isCatSelected ? 'text-white' : 'text-slate-400'}`}>{name}</span>
                      <span className="text-xs text-slate-500 font-mono">{catPct}%</span>
                      <span className={`text-xs font-medium font-mono ${isCatSelected ? 'text-white' : 'text-slate-300'}`}>
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)}
                      </span>
                    </button>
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
