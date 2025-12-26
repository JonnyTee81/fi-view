'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { sankey, sankeyLinkHorizontal, SankeyGraph } from 'd3-sankey';
import { SankeyData } from '@/lib/types/sankey';

interface Props {
  data: SankeyData;
  width?: number;
  height?: number;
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

export default function SankeyDiagram({ data, width = 1200, height = 600 }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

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

    // Add node labels
    g.append('g')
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
      .style('pointer-events', 'none');
  }, [data, width, height]);

  if (!data.nodes.length) {
    return (
      <div className="flex items-center justify-center h-96 text-zinc-500">
        No data to visualize. Please load your transaction and category data.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <svg
        ref={svgRef}
        width={width}
        height={height}
        className="sankey-diagram"
      />
    </div>
  );
}
