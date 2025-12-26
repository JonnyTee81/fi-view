export interface SankeyNode {
  id: string;
  name: string;
  value: number;
  level: number; // 0=Income Sources/Expense Type, 1=Groups, 2=Categories
  type: 'Income' | 'Expense';
  group?: string;
  color?: string;
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
  color?: string;
}

export interface SankeyData {
  nodes: SankeyNode[];
  links: SankeyLink[];
}
