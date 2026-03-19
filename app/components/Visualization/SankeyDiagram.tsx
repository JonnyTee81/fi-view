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
  onNodeSelect?: (nodeName: string | null) => void;
  alwaysShowDetails?: boolean;
  onExportSVG?: (svgEl: SVGSVGElement) => void;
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

export default function SankeyDiagram({ data, transactions, categories, dateRange, width = 1200, height = 600, externalSelectedNode, onNodeSelect, alwaysShowDetails = false, onExportSVG }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedNode, setSelectedNode] = useState<SankeyNodeExtended | null>(null);
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width, height });
  const pieChartRef = useRef<SVGSVGElement>(null);

  // Handle node selection callback
  const handleNodeSelect = (node: SankeyNodeExtended | null) => {
    setSelectedNode(node);
    onNodeSelect?.(node?.name || null);
  };

  // Handle responsive sizing
  useEffect(() => {
    if (!containerRef.current) return;

    const updateDimensions = () => {
      if (!containerRef.current) return;
      const containerWidth = containerRef.current.offsetWidth;

      // Responsive height based on screen size
      const isMobile = window.innerWidth < 640;
      const isTablet = window.innerWidth >= 640 && window.innerWidth < 1024;

      let newHeight = height;
      if (isMobile) {
        newHeight = 400; // Shorter on mobile
      } else if (isTablet) {
        newHeight = 500;
      }

      setDimensions({
        width: Math.min(containerWidth, width),
        height: newHeight
      });
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [width, height]);

  // Handle external node selection
  useEffect(() => {
    if (externalSelectedNode) {
      const node = data.nodes.find(n => n.name === externalSelectedNode);
      if (node) {
        setSelectedNode(node as SankeyNodeExtended);
        onNodeSelect?.(node.name || null);
      }
    }
  }, [externalSelectedNode, data.nodes, onNodeSelect]);

  useEffect(() => {
    if (!svgRef.current || !data.nodes.length) return;

    // Clear previous render
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current);

    // Responsive margins
    const isMobile = dimensions.width < 640;
    const margin = isMobile
      ? { top: 10, right: 10, bottom: 10, left: 10 }
      : { top: 10, right: 150, bottom: 10, left: 150 };

    const innerWidth = dimensions.width - margin.left - margin.right;
    const innerHeight = dimensions.height - margin.top - margin.bottom;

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
        handleNodeSelect(d);
      })
      .on('mouseenter', function(event, d: any) {
        d3.select(this).style('fill', '#10b981').style('text-decoration', 'underline');
      })
      .on('mouseleave', function(event, d: any) {
        d3.select(this).style('fill', '#ededed').style('text-decoration', 'none');
      })
      .append('title')
      .text((d: any) => `$${d.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  }, [data, dimensions]);

  // Get related items for selected node
  const getNodeDetails = () => {
    // Handle special "Total Income" synthetic node
    if (!selectedNode && externalSelectedNode === 'Total Income') {
      const incomeNodes = data.nodes.filter(n => n.level === 0 && n.type === 'Income');
      const itemsWithoutColors = incomeNodes.map(n => ({
        name: n.name,
        value: n.value
      }));
      const items = generateCategoryColors(itemsWithoutColors);
      const total = items.reduce((sum, item) => sum + item.value, 0);
      return { type: 'pie', items, total, transactions: [] };
    }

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

    // Responsive pie chart size
    const isMobile = window.innerWidth < 640;
    const isTablet = window.innerWidth >= 640 && window.innerWidth < 1024;
    const pieWidth = isMobile ? 200 : isTablet ? 250 : 300;
    const pieHeight = isMobile ? 200 : isTablet ? 250 : 300;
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
          handleNodeSelect(node as SankeyNodeExtended);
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

  const handleExportSVG = () => {
    if (svgRef.current && onExportSVG) onExportSVG(svgRef.current);
  };

  return (
    <div className="space-y-4">
      {onExportSVG && (
        <div className="flex justify-end">
          <button
            onClick={handleExportSVG}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 text-sm text-slate-300 hover:text-white transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export SVG
          </button>
        </div>
      )}
      <div ref={containerRef} className="w-full">
        <svg
          ref={svgRef}
          width={dimensions.width}
          height={dimensions.height}
          className="sankey-diagram w-full"
        />
      </div>

      {/* Node details panel */}
      {(selectedNode || alwaysShowDetails) && nodeDetails.type !== 'none' && (
        <div className="p-4 sm:p-6 rounded-lg bg-slate-800/30 border border-slate-700/50">
          <div className="flex items-start sm:items-center justify-between mb-4 gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="text-base sm:text-lg font-semibold text-white truncate">
                {selectedNode?.name || externalSelectedNode || 'Category Details'}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400">
                {nodeDetails.type === 'transactions'
                  ? `${nodeDetails.transactions.length} ${nodeDetails.transactions.length === 1 ? 'transaction' : 'transactions'}`
                  : `${nodeDetails.items.length} ${nodeDetails.items.length === 1 ? 'item' : 'items'}`
                } • Total: ${nodeDetails.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Go Up button - show when at Level 2 (categories) */}
              {selectedNode && selectedNode.level === 2 && selectedNode.group && (
                <button
                  onClick={() => {
                    // Navigate to parent group (Level 1)
                    const parentNode = data.nodes.find(n => n.level === 1 && n.name === selectedNode.group);
                    if (parentNode) {
                      handleNodeSelect(parentNode as SankeyNodeExtended);
                    }
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-xs sm:text-sm text-slate-300 hover:text-white transition-colors"
                  title={`Go up to ${selectedNode.group}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                  <span className="hidden sm:inline">Up to {selectedNode.group}</span>
                  <span className="sm:hidden">Up</span>
                </button>
              )}
              {/* Go Up button - show when at Level 1 (groups) */}
              {selectedNode && selectedNode.level === 1 && (() => {
                // Find parent Level 0 income source by looking at links
                const parentLink = data.links.find(link => link.target === selectedNode.id);
                if (parentLink) {
                  const parentNode = data.nodes.find(n => n.id === parentLink.source);
                  if (parentNode) {
                    return (
                      <button
                        onClick={() => {
                          handleNodeSelect(parentNode as SankeyNodeExtended);
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-xs sm:text-sm text-slate-300 hover:text-white transition-colors"
                        title={`Go up to ${parentNode.name}`}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                        </svg>
                        <span className="hidden sm:inline">Up to {parentNode.name}</span>
                        <span className="sm:hidden">Up</span>
                      </button>
                    );
                  }
                }
                return null;
              })()}
              {/* Go Up button - show when at Level 0 (income sources) */}
              {selectedNode && selectedNode.level === 0 && (
                <button
                  onClick={() => {
                    // Navigate to Total Income by clearing selected node and setting external
                    setSelectedNode(null);
                    if (onNodeSelect) {
                      onNodeSelect('Total Income');
                    }
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-xs sm:text-sm text-slate-300 hover:text-white transition-colors"
                  title="Go up to Total Income"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                  <span className="hidden sm:inline">Up to Total Income</span>
                  <span className="sm:hidden">Up</span>
                </button>
              )}
              {!alwaysShowDetails && (
                <button
                  onClick={() => handleNodeSelect(null)}
                  className="flex-shrink-0 text-zinc-400 hover:text-white transition-colors p-1"
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Pie chart for level 0 and 1 */}
          {nodeDetails.type === 'pie' && (
            <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
              <div className="flex-shrink-0 flex justify-center">
                <svg ref={pieChartRef}></svg>
              </div>
              <div className="flex-1 space-y-2">
                {nodeDetails.items
                  .sort((a, b) => b.value - a.value)
                  .map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg transition-all cursor-pointer gap-2"
                      style={{
                        background: hoveredSlice === item.name ? 'rgba(30, 41, 59, 0.5)' : 'rgba(15, 23, 42, 0.5)',
                        border: hoveredSlice === item.name ? '1px solid rgb(16, 185, 129)' : '1px solid rgba(71, 85, 105, 0.5)',
                        transform: hoveredSlice === item.name ? 'scale(1.02)' : 'scale(1)'
                      }}
                      onClick={() => {
                        // Find the node for this item and select it to drill down
                        const node = data.nodes.find(n => n.name === item.name);
                        if (node) {
                          handleNodeSelect(node as SankeyNodeExtended);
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
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ background: item.color }}
                        />
                        <span className="text-white text-sm sm:text-base truncate">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-3 sm:gap-4 pl-6 sm:pl-0">
                        <span className="text-zinc-400 text-xs sm:text-sm">
                          {((item.value / nodeDetails.total) * 100).toFixed(1)}%
                        </span>
                        <span className="text-white font-medium text-sm sm:text-base">
                          ${item.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span className="text-zinc-500 text-xs hidden sm:inline">→</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Transaction list for level 2 */}
          {nodeDetails.type === 'transactions' && (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {/* Table header - hidden on mobile */}
              <div className="hidden sm:grid grid-cols-5 gap-4 p-3 text-xs font-semibold text-zinc-400 border-b border-slate-700/50">
                <div>Date</div>
                <div className="col-span-2">Description</div>
                <div>Category</div>
                <div className="text-right">Amount</div>
              </div>
              {/* Transaction rows */}
              {nodeDetails.transactions
                .sort((a, b) => b.date.getTime() - a.date.getTime())
                .map((txn, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-4 p-3 rounded-lg bg-slate-900/50 border border-slate-700/50"
                  >
                    {/* Mobile layout */}
                    <div className="sm:hidden space-y-1">
                      <div className="flex justify-between items-start">
                        <div className="text-sm text-white font-medium flex-1 pr-2">{txn.description}</div>
                        <div className="text-white font-medium text-sm whitespace-nowrap">
                          ${txn.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                      <div className="flex justify-between text-xs text-zinc-400">
                        <span>{txn.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        <span>{txn.category}</span>
                      </div>
                    </div>
                    {/* Desktop layout */}
                    <div className="hidden sm:block text-sm text-zinc-400">
                      {txn.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    <div className="hidden sm:block col-span-2 text-white">{txn.description}</div>
                    <div className="hidden sm:block text-sm text-zinc-300">{txn.category}</div>
                    <div className="hidden sm:block text-white font-medium text-right">
                      ${txn.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
