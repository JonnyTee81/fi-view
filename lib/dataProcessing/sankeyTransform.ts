import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';
import { SankeyData, SankeyNode, SankeyLink } from '@/lib/types/sankey';

/**
 * Transform transaction and category data into Sankey diagram format
 * 3-level hierarchy: Income Sources/Expense Type → Groups → Categories
 */
export function transformToSankeyData(
  transactions: Transaction[],
  categories: Category[],
  dateRange: { startDate: Date; endDate: Date }
): SankeyData {
  // Filter transactions by date range
  const filteredTransactions = transactions.filter(
    (t) => t.date >= dateRange.startDate && t.date <= dateRange.endDate
  );

  // Create category lookup map (exclude hidden categories)
  const categoryMap = new Map(
    categories
      .filter((c) => !c.hideFromReports)
      .map((c) => [c.category, c])
  );

  // Track all nodes and links
  const nodes: SankeyNode[] = [];
  const links: SankeyLink[] = [];
  const nodeIds = new Set<string>();

  // Aggregation maps
  const sourceToGroupAggregation = new Map<string, number>();
  const groupToCategoryAggregation = new Map<string, number>();

  // For income: use category names as "sources" (e.g., "Primary Salary", "Side Business")
  // For expenses: aggregate all into "Expenses" node
  filteredTransactions.forEach((transaction) => {
    const category = categoryMap.get(transaction.category);
    if (!category) return;

    const absAmount = Math.abs(transaction.amount);
    const type = category.type;
    const group = category.group;
    const cat = category.category;

    // Level 0 → Level 1: Source/Type → Group
    let sourceNode: string;
    if (type === 'Income') {
      // For income, use individual income categories as sources
      sourceNode = cat; // e.g., "Primary Salary", "Side Business"
    } else {
      // For expenses, use a single "Expenses" node (or could use groups directly)
      // Based on mockup, it appears expenses flow from groups directly
      // Let's use group as the first level for expenses
      sourceNode = group; // e.g., "Taxes", "Housing"
    }

    // For income: Source (Primary Salary) → Group (Employment Income) → Category (Primary Salary)
    // This creates redundancy, so let's simplify for income:
    // Income flows: Income Source → Group → (skip redundant category level)

    if (type === 'Income') {
      // Income: Source → Group
      const sourceGroupKey = `${sourceNode}→${group}`;
      sourceToGroupAggregation.set(
        sourceGroupKey,
        (sourceToGroupAggregation.get(sourceGroupKey) || 0) + absAmount
      );
    } else {
      // Expense: Group → Category
      const groupCategoryKey = `${group}→${cat}`;
      groupToCategoryAggregation.set(
        groupCategoryKey,
        (groupToCategoryAggregation.get(groupCategoryKey) || 0) + absAmount
      );
    }
  });

  // Create nodes and links from aggregations

  // Income flow: Source → Group
  sourceToGroupAggregation.forEach((value, key) => {
    const [source, target] = key.split('→');

    // Add source node (income source)
    if (!nodeIds.has(source)) {
      nodes.push({
        id: source,
        name: source,
        value: 0,
        level: 0,
        type: 'Income',
        color: getColorForNode(source, 'Income'),
      });
      nodeIds.add(source);
    }

    // Add group node
    if (!nodeIds.has(target)) {
      nodes.push({
        id: target,
        name: target,
        value: 0,
        level: 1,
        type: 'Income',
        group: target,
        color: getColorForNode(target, 'Income'),
      });
      nodeIds.add(target);
    }

    // Add link
    links.push({ source, target, value });
  });

  // Expense flow: Group → Category
  groupToCategoryAggregation.forEach((value, key) => {
    const [group, category] = key.split('→');

    // Add group node (expense group)
    if (!nodeIds.has(group)) {
      nodes.push({
        id: group,
        name: group,
        value: 0,
        level: 0,
        type: 'Expense',
        group: group,
        color: getColorForNode(group, 'Expense'),
      });
      nodeIds.add(group);
    }

    // Add category node
    if (!nodeIds.has(category)) {
      nodes.push({
        id: category,
        name: category,
        value: 0,
        level: 1,
        type: 'Expense',
        group: group,
        color: getColorForNode(group, 'Expense'),
      });
      nodeIds.add(category);
    }

    // Add link
    links.push({ source: group, target: category, value });
  });

  return { nodes, links };
}

/**
 * Get color for a node based on its name/type
 * Matches the mockup's color scheme
 */
function getColorForNode(nodeName: string, type: 'Income' | 'Expense'): string {
  if (type === 'Income') {
    // Income colors - green spectrum
    const incomeColors: Record<string, string> = {
      'Primary Salary': '#059669',
      'Side Business': '#10b981',
      'Employment Income': '#059669',
      'Business Income': '#10b981',
      'Other Income': '#34d399',
    };
    return incomeColors[nodeName] || '#10b981';
  }

  // Expense colors - varied by group
  const expenseColors: Record<string, string> = {
    Taxes: '#dc2626',
    Housing: '#ea580c',
    Savings: '#3b82f6',
    Food: '#8b5cf6',
    Transportation: '#6366f1',
    Insurance: '#ec4899',
    Healthcare: '#f59e0b',
    Entertainment: '#14b8a6',
  };

  // Try to match by group name (case-insensitive partial match)
  const lowerNodeName = nodeName.toLowerCase();
  for (const [key, color] of Object.entries(expenseColors)) {
    if (lowerNodeName.includes(key.toLowerCase())) {
      return color;
    }
  }

  // Default color for unknown categories
  return '#64748b';
}
