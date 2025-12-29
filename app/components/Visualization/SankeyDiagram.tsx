'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { sankey, sankeyLinkHorizontal, SankeyGraph } from 'd3-sankey';
import { SankeyData } from '@/lib/types/sankey';
import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';

interface Props {
  data: SankeyData;
  transactions: Transaction[];
  categories: Category[];
  dateRange: { startDate: Date; endDate: Date };
  width?: number;
  height?: number;
  externalSelectedNode?: string | null;
}

type SankeyNodeExtended = {
  id?: string;
  name?: string;
  value?: number;
  level?: number;
  type?: 'Income' | 'Expense';
  group?: string;
  color?: string;
  x0?: number;
  x1?: number;
  y0?: number;
  y1?: number;
};

type SankeyLinkExtended = {
  source: string | SankeyNodeExtended;
  target: string | SankeyNodeExtended;
  value: number;
  width?: number;
  y0?: number;
  y1?: number;
};

// Generate distinct colors for pie chart categories
const generateCategoryColors = (items: Array<{ name: string; value: number }>) => {
  const colorPalette = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
    '#ec4899', '#14b8a6', '#f97316', '#06b6d4', '#a855f7',
    '#84cc16', '#f43f5e', '#0ea5e9', '#d946ef', '#eab308',
    '#22c55e', '#f472b6', '#2dd4bf', '#fb923c', '#c084fc'
  ];

  return items.map((item, index) => ({
    ...item,
    color: colorPalette[index % colorPalette.length]
  }));
};

export default function SankeyDiagram({ data, transactions, categories, dateRange, width = 1200, height = 600, externalSelectedNode }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedNode, setSelectedNode] = useState<SankeyNodeExtended | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const pieChartRef = useRef<SVGSVGElement>(null);

  // Handle external node selection
  useEffect(() => {
    if (externalSelectedNode) {
      const node = data.nodes.find(n => n.name === externalSelectedNode);
      if (node) {
        setSelectedNode(node as SankeyNodeExtended);
      }
    }
  }, [externalSelectedNode, data.nodes]);

  useEffect(() => {
    if (!svgRef.current || !data.nodes.length) return;

    // Clear previous render
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current);
    const margin = { top: 10, right: 150, bottom: 10, left: 150 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Create main group with margins
    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Configure Sankey layout
    const sankeyLayout = sankey<SankeyNodeExtended, SankeyLinkExtended>()
      .nodeId((d: any) => d.id)
      .nodeWidth(15)
      .nodePadding(10)
      .extent([
        [1, 1],
        [innerWidth - 1, innerHeight - 6],
      ]);

    // Create graph
    const graph: SankeyGraph<SankeyNodeExtended, SankeyLinkExtended> = {
      nodes: data.nodes.map((d) => ({ ...d })),
      links: data.links.map((d) => ({ ...d })),
    };

    // Apply layout
    sankeyLayout(graph);

    // Draw links
    g.append('g')
      .attr('class', 'links')
      .attr('fill', 'none')
      .selectAll('path')
      .data(graph.links)
      .join('path')
      .attr('d', sankeyLinkHorizontal())
      .attr('stroke', (d: any) => {
        const sourceNode = d.source as SankeyNodeExtended;
        return sourceNode.color || '#64748b';
      })
      .attr('stroke-width', (d: any) => Math.max(1, d.width || 0))
      .attr('opacity', 0.5)
      .on('mouseenter', function () {
        d3.select(this).attr('opacity', 0.8);
      })
      .on('mouseleave', function () {
        d3.select(this).attr('opacity', 0.5);
      })
      .append('title')
      .text((d: any) => {
        const sourceNode = d.source as SankeyNodeExtended;
        const targetNode = d.target as SankeyNodeExtended;
        return `${sourceNode.name} → ${targetNode.name}\n$${d.value.toLocaleString()}`;
      });

    // Draw nodes
    const node = g
      .append('g')
      .attr('class', 'nodes')
      .selectAll('rect')
      .data(graph.nodes)
      .join('rect')
      .attr('x', (d: any) => d.x0)
      .attr('y', (d: any) => d.y0)
      .attr('height', (d: any) => d.y1 - d.y0)
      .attr('width', (d: any) => d.x1 - d.x0)
      .attr('fill', (d: any) => d.color || '#64748b')
      .attr('stroke', '#1a1a1a')
      .attr('stroke-width', 1)
      .on('mouseenter', function () {
        d3.select(this).attr('opacity', 0.8);
      })
      .on('mouseleave', function () {
        d3.select(this).attr('opacity', 1);
      });

    // Add tooltips to nodes
    node.append('title').text((d: any) => {
      const totalValue = d.value || 0;
      return `${d.name}\n$${totalValue.toLocaleString()}`;
    });

    // Add node labels (clickable)
    const labels = g.append('g')
      .attr('class', 'labels')
      .selectAll('text')
      .data(graph.nodes)
      .join('text')
      .attr('x', (d: any) => (d.x0 < innerWidth / 2 ? d.x1 + 6 : d.x0 - 6))
      .attr('y', (d: any) => (d.y1 + d.y0) / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', (d: any) => (d.x0 < innerWidth / 2 ? 'start' : 'end'))
      .text((d: any) => d.name)
      .style('font-size', '12px')
      .style('fill', '#ededed')
      .style('cursor', 'pointer')
      .style('user-select', 'none')
      .on('click', function(event, d: any) {
        setSelectedNode(d);
      })
      .on('mouseenter', function(event, d: any) {
        d3.select(this).style('fill', '#10b981').style('text-decoration', 'underline');
      })
      .on('mouseleave', function(event, d: any) {
        d3.select(this).style('fill', '#ededed').style('text-decoration', 'none');
      })
      .append('title')
      .text((d: any) => `$${d.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  }, [data, width, height]);

  // Get related items for selected node
  const getNodeDetails = () => {
    if (!selectedNode) return { type: 'none', items: [], total: 0, transactions: [] };

    // For level 2 (categories), show transactions
    if (selectedNode.level === 2 && selectedNode.name !== 'Savings') {
      const filteredTxns = transactions.filter(t => {
        const cat = categories.find(c => c.category === t.category);
        return t.category === selectedNode.name &&
               t.date >= dateRange.startDate &&
               t.date <= dateRange.endDate &&
               cat && !cat.hideFromReports;
      });

      const total = filteredTxns.reduce((sum, t) => sum + Math.abs(t.amount), 0);

      return {
        type: 'transactions',
        items: [],
        total,
        transactions: filteredTxns.map(t => ({
          date: t.date,
          description: t.description || 'No description',
          category: t.category,
          amount: Math.abs(t.amount),
          account: t.account || 'Unknown'
        }))
      };
    }

    // For level 0 and 1, show pie chart breakdown
    const itemsWithoutColors: Array<{ name: string; value: number }> = [];

    // Find all links where this node is either source or target
    const outgoingLinks = data.links.filter(link => link.source === selectedNode.id);
    const incomingLinks = data.links.filter(link => link.target === selectedNode.id);

    if (outgoingLinks.length > 0) {
      // Show where money flows TO from this node
      outgoingLinks.forEach(link => {
        const targetNode = data.nodes.find(n => n.id === link.target);
        if (targetNode) {
          itemsWithoutColors.push({
            name: targetNode.name,
            value: link.value
          });
        }
      });
    } else if (incomingLinks.length > 0) {
      // Show where money flows FROM to this node
      incomingLinks.forEach(link => {
        const sourceNode = data.nodes.find(n => n.id === link.source);
        if (sourceNode) {
          itemsWithoutColors.push({
            name: sourceNode.name,
            value: link.value
          });
        }
      });
    }

    // Generate distinct colors for categories
    const items = generateCategoryColors(itemsWithoutColors);

    const total = items.reduce((sum, item) => sum + item.value, 0);
    return { type: 'pie', items, total, transactions: [] };
  };

  const nodeDetails = getNodeDetails();

  // Draw pie chart when selected node is level 0 or 1
  useEffect(() => {
    if (!pieChartRef.current || nodeDetails.type !== 'pie' || nodeDetails.items.length === 0) {
      if (pieChartRef.current) {
        d3.select(pieChartRef.current).selectAll('*').remove();
      }
      return;
    }

    const svg = d3.select(pieChartRef.current);
    svg.selectAll('*').remove();

    const pieWidth = 300;
    const pieHeight = 300;
    const radius = Math.min(pieWidth, pieHeight) / 2 - 10;

    const g = svg
      .attr('width', pieWidth)
      .attr('height', pieHeight)
      .append('g')
      .attr('transform', `translate(${pieWidth / 2},${pieHeight / 2})`);

    const pie = d3.pie<{ name: string; value: number; color: string }>()
      .value(d => d.value)
      .sort(null);

    const arc = d3.arc<any>()
      .innerRadius(0)
      .outerRadius(radius);

    const arcs = g.selectAll('arc')
      .data(pie(nodeDetails.items))
      .enter()
      .append('g');

    arcs.append('path')
      .attr('class', (d: any) => `pie-slice-${d.data.name.replace(/[^a-zA-Z0-9]/g, '-')}`)
      .attr('d', arc)
      .attr('fill', (d: any) => d.data.color)
      .attr('stroke', '#1a1a1a')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('click', function(event, d: any) {
        // Drill down to the clicked category
        const node = data.nodes.find(n => n.name === d.data.name);
        if (node) {
          setSelectedNode(node as SankeyNodeExtended);
        }
      })
      .on('mouseenter', function(event, d: any) {
        d3.select(this).attr('opacity', 0.8);
        setHoveredSlice(d.data.name);
      })
      .on('mouseleave', function() {
        d3.select(this).attr('opacity', 1);
        setHoveredSlice(null);
      })
      .append('title')
      .text((d: any) => `${d.data.name}: $${d.data.value.toLocaleString()}`);

    // Add percentage labels to pie slices
    arcs.append('text')
      .attr('transform', (d: any) => {
        const [x, y] = arc.centroid(d);
        return `translate(${x}, ${y})`;
      })
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .style('fill', 'white')
      .style('font-size', '12px')
      .style('font-weight', 'bold')
      .style('pointer-events', 'none')
      .text((d: any) => {
        const percentage = (d.data.value / nodeDetails.total) * 100;
        return percentage > 5 ? `${percentage.toFixed(0)}%` : ''; // Only show if slice is large enough
      });

  }, [nodeDetails, setHoveredSlice]);

  if (!data.nodes.length) {
    return (
      <div className="flex items-center justify-center h-96 text-zinc-500">
        No data to visualize. Please load your transaction and category data.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <svg
          ref={svgRef}
          width={width}
          height={height}
          className="sankey-diagram"
        />
      </div>

      {/* Node details panel */}
      {selectedNode && nodeDetails.type !== 'none' && (
        <div className="p-4 rounded-lg" style={{ background: 'var(--card-bg)', border: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-white">{selectedNode.name}</h3>
              <p className="text-sm text-zinc-400">
                {nodeDetails.type === 'transactions'
                  ? `${nodeDetails.transactions.length} ${nodeDetails.transactions.length === 1 ? 'transaction' : 'transactions'}`
                  : `${nodeDetails.items.length} ${nodeDetails.items.length === 1 ? 'item' : 'items'}`
                } • Total: ${nodeDetails.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Pie chart for level 0 and 1 */}
          {nodeDetails.type === 'pie' && (
            <div className="flex gap-6">
              <div className="flex-shrink-0">
                <svg ref={pieChartRef}></svg>
              </div>
              <div className="flex-1 space-y-2">
                {nodeDetails.items
                  .sort((a, b) => b.value - a.value)
                  .map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg transition-all cursor-pointer"
                      style={{
                        background: hoveredSlice === item.name ? 'var(--card-bg)' : 'var(--background)',
                        border: hoveredSlice === item.name ? '1px solid var(--accent-green)' : '1px solid var(--border)',
                        transform: hoveredSlice === item.name ? 'scale(1.02)' : 'scale(1)'
                      }}
                      onClick={() => {
                        // Find the node for this item and select it to drill down
                        const node = data.nodes.find(n => n.name === item.name);
                        if (node) {
                          setSelectedNode(node as SankeyNodeExtended);
                        }
                      }}
                      onMouseEnter={() => {
                        setHoveredSlice(item.name);
                        // Highlight corresponding pie slice
                        const slice = d3.select(`.pie-slice-${item.name.replace(/[^a-zA-Z0-9]/g, '-')}`);
                        slice.attr('opacity', 0.8);
                      }}
                      onMouseLeave={() => {
                        setHoveredSlice(null);
                        // Reset pie slice
                        const slice = d3.select(`.pie-slice-${item.name.replace(/[^a-zA-Z0-9]/g, '-')}`);
                        slice.attr('opacity', 1);
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ background: item.color }}
                        />
                        <span className="text-white">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-zinc-400 text-sm">
                          {((item.value / nodeDetails.total) * 100).toFixed(1)}%
                        </span>
                        <span className="text-white font-medium">
                          ${item.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span className="text-zinc-500 text-xs">→</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Transaction list for level 2 */}
          {nodeDetails.type === 'transactions' && (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {/* Table header */}
              <div className="grid grid-cols-5 gap-4 p-3 text-xs font-semibold text-zinc-400 border-b" style={{ borderColor: 'var(--border)' }}>
                <div>Date</div>
                <div className="col-span-2">Description</div>
                <div>Category</div>
                <div className="text-right">Amount</div>
                <div>Account</div>
              </div>
              {/* Transaction rows */}
              {nodeDetails.transactions
                .sort((a, b) => b.date.getTime() - a.date.getTime())
                .map((txn, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-5 gap-4 p-3 rounded-lg items-center"
                    style={{ background: 'var(--background)', border: '1px solid var(--border)' }}
                  >
                    <div className="text-sm text-zinc-400">
                      {txn.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    <div className="col-span-2 text-white">{txn.description}</div>
                    <div className="text-sm text-zinc-300">{txn.category}</div>
                    <div className="text-white font-medium text-right">
                      ${txn.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-sm text-zinc-400">{txn.account}</div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
