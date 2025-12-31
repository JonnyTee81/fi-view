import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';
import { SankeyData, SankeyNode, SankeyLink } from '@/lib/types/sankey';

/**
 * Transform transaction and category data into Sankey diagram format
 * 3-level hierarchy: Income Sources (left) → Groups (middle) → Categories (right)
 */
export function transformToSankeyData(
  transactions: Transaction[],
  categories: Category[],
  dateRange: { startDate: Date; endDate: Date },
  showSavings: boolean = true
): SankeyData {
  console.log('=== SANKEY TRANSFORM DEBUG ===');
  console.log('Date Range:', {
    startDate: dateRange.startDate.toLocaleDateString(),
    endDate: dateRange.endDate.toLocaleDateString(),
  });
  console.log('Total transactions before filter:', transactions.length);

  // Filter transactions by date range and exclude those without a category
  const filteredTransactions = transactions.filter(
    (t) => t.date >= dateRange.startDate && t.date <= dateRange.endDate && t.category && t.category.trim() !== ''
  );

  console.log('Filtered transactions:', filteredTransactions.length);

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

  // Aggregation maps for 3-level flow
  const sourceToGroupAggregation = new Map<string, number>(); // Level 0 → Level 1
  const groupToCategoryAggregation = new Map<string, number>(); // Level 1 → Level 2

  // Track expense transactions for debugging
  let incomeTransactionCount = 0;
  let expenseTransactionCount = 0;
  let expenseTransactionTotal = 0;

  // Process transactions to build the 3-level structure
  filteredTransactions.forEach((transaction) => {
    const category = categoryMap.get(transaction.category);
    if (!category) return;

    // Skip Transfer types
    if (category.type === 'Transfer') return;

    const absAmount = Math.abs(transaction.amount);
    const type = category.type;
    const group = category.group;
    const cat = category.category;

    if (type === 'Income') {
      incomeTransactionCount++;
      // Level 0: Income source (Primary Salary, Side Business, etc.)
      // Level 1: Skip for income (income sources flow directly to expense groups)
      // We'll aggregate income at Level 0 and it flows to expense groups
      const sourceKey = cat; // Income source name

      // For now, we'll track income sources but they'll connect to expense groups
      // when we process the expense transactions
      const sourceGroupKey = `${sourceKey}→${group}`;
      sourceToGroupAggregation.set(
        sourceGroupKey,
        (sourceToGroupAggregation.get(sourceGroupKey) || 0) + absAmount
      );
    } else {
      // Level 1: Expense Group (Bills, Investments, Shopping, etc.)
      // Level 2: Individual Category (Gas, Electric, Crypto, etc.)
      expenseTransactionCount++;
      expenseTransactionTotal += absAmount;
      const groupCategoryKey = `${group}→${cat}`;
      groupToCategoryAggregation.set(
        groupCategoryKey,
        (groupToCategoryAggregation.get(groupCategoryKey) || 0) + absAmount
      );
    }
  });

  console.log('Transaction counts:', {
    income: incomeTransactionCount,
    expense: expenseTransactionCount,
    expenseTotal: expenseTransactionTotal,
  });

  // Calculate total income by source
  const incomeBySource = new Map<string, number>();
  sourceToGroupAggregation.forEach((value, key) => {
    const source = key.split('→')[0];
    incomeBySource.set(source, (incomeBySource.get(source) || 0) + value);
  });

  // Calculate total expense by group
  const expenseByGroup = new Map<string, number>();
  groupToCategoryAggregation.forEach((value, key) => {
    const group = key.split('→')[0];
    expenseByGroup.set(group, (expenseByGroup.get(group) || 0) + value);
  });

  // Calculate proportions for income → group connections
  const totalIncome = Array.from(incomeBySource.values()).reduce((a, b) => a + b, 0);
  const totalExpenseByGroup = Array.from(expenseByGroup.values()).reduce((a, b) => a + b, 0);

  console.log('Total Income:', totalIncome);
  console.log('Total Expense by Group:', totalExpenseByGroup);
  console.log('Expense by Group breakdown:', Object.fromEntries(expenseByGroup));

  // Create Level 0 → Level 1 links (Income Sources → Expense Groups)
  incomeBySource.forEach((incomeAmount, source) => {
    // Add income source node (Level 0)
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

    // Create links from this income source to all expense groups proportionally
    expenseByGroup.forEach((groupExpense, group) => {
      const proportion = incomeAmount / totalIncome;
      const linkValue = groupExpense * proportion;

      // Add group node (Level 1)
      if (!nodeIds.has(group)) {
        nodes.push({
          id: group,
          name: group,
          value: 0,
          level: 1,
          type: 'Expense',
          group: group,
          color: getColorForNode(group, 'Expense'),
        });
        nodeIds.add(group);
      }

      // Add link from income source to expense group
      links.push({ source, target: group, value: linkValue });
    });
  });

  // Create Level 1 → Level 2 links (Expense Groups → Categories)
  groupToCategoryAggregation.forEach((value, key) => {
    const [group, category] = key.split('→');

    // Add category node (Level 2)
    if (!nodeIds.has(category)) {
      nodes.push({
        id: category,
        name: category,
        value: 0,
        level: 2,
        type: 'Expense',
        group: group,
        color: getColorForNode(group, 'Expense'),
      });
      nodeIds.add(category);
    }

    // Add link from group to category
    links.push({ source: group, target: category, value });
  });

  // Calculate Net and add Savings node (if showSavings is true)
  if (showSavings) {
    const net = totalIncome - totalExpenseByGroup;

    if (net > 0) {
      // Positive net: Add Savings on the right (Level 2)
      const savingsNodeId = 'Savings';
      if (!nodeIds.has(savingsNodeId)) {
        nodes.push({
          id: savingsNodeId,
          name: 'Savings',
          value: 0,
          level: 2,
          type: 'Income', // It's a destination for positive cash flow
          color: '#10b981',
        });
        nodeIds.add(savingsNodeId);
      }

      // Create links from income sources to Savings proportionally
      incomeBySource.forEach((incomeAmount, source) => {
        const proportion = incomeAmount / totalIncome;
        const savingsAmount = net * proportion;
        links.push({ source, target: savingsNodeId, value: savingsAmount });
      });
    } else if (net < 0) {
      // Negative net: Add Savings on the left (Level 0) as a source
      const savingsNodeId = 'Savings';
      const absNet = Math.abs(net);

      if (!nodeIds.has(savingsNodeId)) {
        nodes.push({
          id: savingsNodeId,
          name: 'Savings',
          value: absNet,
          level: 0,
          type: 'Expense', // It's a source to cover negative cash flow
          color: '#ef4444', // Red for drawing from savings
        });
        nodeIds.add(savingsNodeId);
      }

      // Create links from Savings to expense groups proportionally
      expenseByGroup.forEach((groupExpense, group) => {
        const proportion = groupExpense / totalExpenseByGroup;
        const savingsAmount = absNet * proportion;
        links.push({ source: savingsNodeId, target: group, value: savingsAmount });
      });
    }
  }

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
      'Reimbursements': '#34d399',
    };
    return incomeColors[nodeName] || '#10b981';
  }

  // Expense colors - varied by group
  const expenseColors: Record<string, string> = {
    'Bills': '#6366f1', // Indigo
    'Investments': '#3b82f6', // Blue
    'Shopping': '#ec4899', // Pink
    'Food & Drink': '#8b5cf6', // Purple
    'Entertainment': '#14b8a6', // Teal
  };

  // Try exact match first
  if (expenseColors[nodeName]) {
    return expenseColors[nodeName];
  }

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
