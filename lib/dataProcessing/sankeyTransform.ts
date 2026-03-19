import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';
import { SankeyData, SankeyNode, SankeyLink } from '@/lib/types/sankey';

export type ViewMode = 'all' | 'income-only' | 'expense-only';

/**
 * Transform transaction and category data into Sankey diagram format
 * 3-level hierarchy: Income Sources (left) → Groups (middle) → Categories (right)
 */
export function transformToSankeyData(
  transactions: Transaction[],
  categories: Category[],
  dateRange: { startDate: Date; endDate: Date },
  showSavings: boolean = true,
  viewMode: ViewMode = 'all',
  excludedCategories: Set<string> = new Set(),
  showCategories: boolean = true
): SankeyData {
  // Filter transactions by date range and exclude those without a category
  const filteredTransactions = transactions.filter(
    (t) => t.date >= dateRange.startDate && t.date <= dateRange.endDate && t.category && t.category.trim() !== ''
  );

  // Create category lookup map (exclude hidden categories and transfers)
  const categoryMap = new Map(
    categories
      .filter((c) => !c.hideFromReports && c.type !== 'Transfer')
      .map((c) => [c.category, c])
  );

  // Track all nodes and links
  const nodes: SankeyNode[] = [];
  const links: SankeyLink[] = [];
  const nodeIds = new Set<string>();

  // Build aggregation maps for both income and expense (regardless of viewMode)
  const sourceToGroupAggregation = new Map<string, number>(); // income category → running total
  const groupToCategoryAggregation = new Map<string, number>(); // group→category → running total

  filteredTransactions.forEach((transaction) => {
    const category = categoryMap.get(transaction.category);
    if (!category) return;
    if (category.type === 'Transfer') return;
    // Apply runtime exclusions
    if (excludedCategories.has(category.category) || excludedCategories.has(category.group)) return;

    const absAmount = Math.abs(transaction.amount);

    if (category.type === 'Income') {
      const sourceKey = category.category;
      sourceToGroupAggregation.set(sourceKey, (sourceToGroupAggregation.get(sourceKey) || 0) + absAmount);
    } else {
      const groupCategoryKey = `${category.group}→${category.category}`;
      groupToCategoryAggregation.set(
        groupCategoryKey,
        (groupToCategoryAggregation.get(groupCategoryKey) || 0) + absAmount
      );
    }
  });

  // Derived totals
  const incomeBySource = sourceToGroupAggregation; // source → total income

  const expenseByGroup = new Map<string, number>();
  groupToCategoryAggregation.forEach((value, key) => {
    const group = key.split('→')[0];
    expenseByGroup.set(group, (expenseByGroup.get(group) || 0) + value);
  });

  const totalIncome = Array.from(incomeBySource.values()).reduce((a, b) => a + b, 0);
  const totalExpenseByGroup = Array.from(expenseByGroup.values()).reduce((a, b) => a + b, 0);

  // ─── income-only mode ──────────────────────────────────────────────────────
  if (viewMode === 'income-only') {
    if (totalIncome === 0) return { nodes, links };

    // Income source nodes at Level 0
    incomeBySource.forEach((incomeAmount, source) => {
      nodes.push({
        id: source,
        name: source,
        value: incomeAmount,
        level: 0,
        type: 'Income',
        color: getColorForNode(source, 'Income'),
      });
      nodeIds.add(source);
    });

    // "All Spending" node at Level 1
    if (totalExpenseByGroup > 0) {
      nodes.push({
        id: 'All Spending',
        name: 'All Spending',
        value: 0,
        level: 1,
        type: 'Expense',
        color: '#6366f1',
      });
      nodeIds.add('All Spending');

      incomeBySource.forEach((incomeAmount, source) => {
        const proportion = incomeAmount / totalIncome;
        links.push({ source, target: 'All Spending', value: totalExpenseByGroup * proportion });
      });
    }

    // "Savings" node at Level 2 if net positive
    if (showSavings) {
      const net = totalIncome - totalExpenseByGroup;
      if (net > 0) {
        nodes.push({
          id: 'Savings',
          name: 'Savings',
          value: 0,
          level: 2,
          type: 'Income',
          color: '#10b981',
        });
        nodeIds.add('Savings');

        incomeBySource.forEach((incomeAmount, source) => {
          const proportion = incomeAmount / totalIncome;
          links.push({ source, target: 'Savings', value: net * proportion });
        });
      }
    }

    if (!showCategories) {
      return {
        nodes: nodes.filter(n => (n.level ?? 0) < 2),
        links: links.filter(l => {
          const target = typeof l.target === 'string' ? l.target : (l.target as SankeyNode).id;
          return nodes.filter(n => (n.level ?? 0) < 2).some(n => n.id === target);
        }),
      };
    }
    return { nodes, links };
  }

  // ─── expense-only mode ─────────────────────────────────────────────────────
  if (viewMode === 'expense-only') {
    if (totalExpenseByGroup === 0) return { nodes, links };

    // Synthetic "Income" source at Level 0
    nodes.push({
      id: 'Income',
      name: 'Income',
      value: totalExpenseByGroup,
      level: 0,
      type: 'Income',
      color: '#10b981',
    });
    nodeIds.add('Income');

    // Expense group nodes at Level 1 + links from Income
    expenseByGroup.forEach((groupTotal, group) => {
      if (!nodeIds.has(group)) {
        nodes.push({
          id: group,
          name: group,
          value: 0,
          level: 1,
          type: 'Expense',
          group,
          color: getColorForNode(group, 'Expense'),
        });
        nodeIds.add(group);
      }
      links.push({ source: 'Income', target: group, value: groupTotal });
    });

    if (showCategories) {
      // Category nodes at Level 2 + links from groups
      groupToCategoryAggregation.forEach((value, key) => {
        const [group, category] = key.split('→');
        if (!nodeIds.has(category)) {
          nodes.push({
            id: category,
            name: category,
            value: 0,
            level: 2,
            type: 'Expense',
            group,
            color: getColorForNode(group, 'Expense'),
          });
          nodeIds.add(category);
        }
        links.push({ source: group, target: category, value });
      });
    }

    return { nodes, links };
  }

  // ─── all mode (default) ────────────────────────────────────────────────────
  // Level 0 → Level 1 links (Income Sources → Expense Groups)
  incomeBySource.forEach((incomeAmount, source) => {
    if (!nodeIds.has(source)) {
      nodes.push({
        id: source,
        name: source,
        value: incomeAmount,
        level: 0,
        type: 'Income',
        color: getColorForNode(source, 'Income'),
      });
      nodeIds.add(source);
    }

    expenseByGroup.forEach((groupExpense, group) => {
      const proportion = incomeAmount / totalIncome;
      const linkValue = groupExpense * proportion;

      if (!nodeIds.has(group)) {
        nodes.push({
          id: group,
          name: group,
          value: 0,
          level: 1,
          type: 'Expense',
          group,
          color: getColorForNode(group, 'Expense'),
        });
        nodeIds.add(group);
      }

      links.push({ source, target: group, value: linkValue });
    });
  });

  // Level 1 → Level 2 links (Expense Groups → Categories)
  if (showCategories) {
    groupToCategoryAggregation.forEach((value, key) => {
      const [group, category] = key.split('→');

      if (!nodeIds.has(category)) {
        nodes.push({
          id: category,
          name: category,
          value: 0,
          level: 2,
          type: 'Expense',
          group,
          color: getColorForNode(group, 'Expense'),
        });
        nodeIds.add(category);
      }

      links.push({ source: group, target: category, value });
    });
  }

  // Savings node
  if (showSavings) {
    const net = totalIncome - totalExpenseByGroup;

    if (net > 0) {
      nodes.push({
        id: 'Savings',
        name: 'Savings',
        value: 0,
        level: 2,
        type: 'Income',
        color: '#10b981',
      });
      nodeIds.add('Savings');

      incomeBySource.forEach((incomeAmount, source) => {
        const proportion = incomeAmount / totalIncome;
        links.push({ source, target: 'Savings', value: net * proportion });
      });
    } else if (net < 0) {
      const absNet = Math.abs(net);
      nodes.push({
        id: 'Savings',
        name: 'Savings',
        value: absNet,
        level: 0,
        type: 'Expense',
        color: '#ef4444',
      });
      nodeIds.add('Savings');

      expenseByGroup.forEach((groupExpense, group) => {
        const proportion = groupExpense / totalExpenseByGroup;
        links.push({ source: 'Savings', target: group, value: absNet * proportion });
      });
    }
  }

  return { nodes, links };
}

/**
 * Get color for a node based on its name/type
 */
function getColorForNode(nodeName: string, type: 'Income' | 'Expense'): string {
  if (type === 'Income') {
    const incomeColors: Record<string, string> = {
      'Primary Salary': '#059669',
      'Side Business': '#10b981',
      'Reimbursements': '#34d399',
    };
    return incomeColors[nodeName] || '#10b981';
  }

  const expenseColors: Record<string, string> = {
    'Bills': '#6366f1',
    'Investments': '#3b82f6',
    'Shopping': '#ec4899',
    'Food & Drink': '#8b5cf6',
    'Entertainment': '#14b8a6',
  };

  if (expenseColors[nodeName]) return expenseColors[nodeName];

  const lowerNodeName = nodeName.toLowerCase();
  for (const [key, color] of Object.entries(expenseColors)) {
    if (lowerNodeName.includes(key.toLowerCase())) return color;
  }

  return '#64748b';
}
