import { Transaction } from '@/lib/types/transactions';
import { Category } from '@/lib/types/categories';

// Sample transactions representing 3 months of data
export function getSampleTransactions(): Transaction[] {
  const now = new Date();
  const transactions: Transaction[] = [];

  // Helper to create dates
  const getDate = (daysAgo: number) => {
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    return date;
  };

  // Income transactions
  const incomeTransactions = [
    // Month 1
    { date: getDate(60), category: 'Primary Salary', amount: 18000, description: 'Monthly salary' },
    { date: getDate(55), category: 'Side Business', amount: 5000, description: 'Consulting project' },
    { date: getDate(50), category: 'Reimbursements', amount: 1050, description: 'Work expense reimbursement' },

    // Month 2
    { date: getDate(30), category: 'Primary Salary', amount: 18000, description: 'Monthly salary' },
    { date: getDate(25), category: 'Side Business', amount: 5000, description: 'Consulting project' },

    // Month 3 (current)
    { date: getDate(5), category: 'Primary Salary', amount: 18000, description: 'Monthly salary' },
    { date: getDate(3), category: 'Side Business', amount: 5000, description: 'Consulting project' },
    { date: getDate(1), category: 'Reimbursements', amount: 1050, description: 'Work expense reimbursement' },
  ];

  // Expense transactions matching new category structure
  const expenseTransactions = [
    // Bills
    { date: getDate(58), category: 'Gas', amount: -120, description: 'Natural gas bill' },
    { date: getDate(56), category: 'Electric', amount: -180, description: 'Electricity bill' },
    { date: getDate(55), category: 'Water', amount: -65, description: 'Water and sewer' },
    { date: getDate(52), category: 'Internet', amount: -80, description: 'Internet service' },
    { date: getDate(50), category: 'Phone', amount: -95, description: 'Mobile phone' },
    { date: getDate(28), category: 'Gas', amount: -125, description: 'Natural gas bill' },
    { date: getDate(26), category: 'Electric', amount: -175, description: 'Electricity bill' },
    { date: getDate(25), category: 'Water', amount: -70, description: 'Water and sewer' },
    { date: getDate(22), category: 'Internet', amount: -80, description: 'Internet service' },
    { date: getDate(20), category: 'Phone', amount: -95, description: 'Mobile phone' },
    { date: getDate(5), category: 'Gas', amount: -130, description: 'Natural gas bill' },
    { date: getDate(4), category: 'Electric', amount: -185, description: 'Electricity bill' },
    { date: getDate(3), category: 'Water', amount: -68, description: 'Water and sewer' },

    // Investments
    { date: getDate(57), category: 'Stocks', amount: -1500, description: 'Vanguard VTSAX purchase' },
    { date: getDate(55), category: 'Crypto', amount: -500, description: 'Bitcoin purchase via Coinbase' },
    { date: getDate(52), category: '401k', amount: -1000, description: 'Employer 401k contribution' },
    { date: getDate(50), category: 'Crypto', amount: -300, description: 'Ethereum purchase' },
    { date: getDate(45), category: 'Real Estate', amount: -800, description: 'Fundrise REIT investment' },
    { date: getDate(27), category: 'Stocks', amount: -1500, description: 'Fidelity index fund' },
    { date: getDate(25), category: '401k', amount: -1000, description: 'Employer 401k contribution' },
    { date: getDate(20), category: 'Crypto', amount: -450, description: 'Bitcoin DCA purchase' },
    { date: getDate(15), category: 'Real Estate', amount: -600, description: 'REI T purchase' },
    { date: getDate(10), category: 'Stocks', amount: -800, description: 'S&P 500 ETF' },
    { date: getDate(4), category: 'Stocks', amount: -1500, description: 'Schwab total market index' },
    { date: getDate(2), category: '401k', amount: -1000, description: 'Employer 401k contribution' },

    // Shopping
    { date: getDate(54), category: 'Clothing', amount: -250, description: 'Nordstrom - dress shirts and slacks' },
    { date: getDate(48), category: 'Electronics', amount: -450, description: 'Best Buy - Sony WH-1000XM5 headphones' },
    { date: getDate(42), category: 'Home Goods', amount: -180, description: 'Target - kitchen utensils and storage' },
    { date: getDate(38), category: 'Gifts', amount: -120, description: 'Amazon - birthday gift for mom' },
    { date: getDate(32), category: 'Clothing', amount: -180, description: 'Nike - running shoes' },
    { date: getDate(24), category: 'Electronics', amount: -350, description: 'Apple Store - iPad case and pencil' },
    { date: getDate(18), category: 'Home Goods', amount: -95, description: 'Bed Bath & Beyond - bathroom organizers' },
    { date: getDate(12), category: 'Gifts', amount: -150, description: 'Etsy - anniversary gift' },
    { date: getDate(6), category: 'Clothing', amount: -200, description: 'Patagonia - winter jacket' },

    // Food & Drink
    { date: getDate(58), category: 'Groceries', amount: -450, description: 'Whole Foods - weekly shopping' },
    { date: getDate(56), category: 'Fast Food', amount: -35, description: 'Chipotle - lunch burrito bowl' },
    { date: getDate(54), category: 'Pizza', amount: -42, description: 'Dominos - Friday night pizza' },
    { date: getDate(52), category: 'Coffee', amount: -28, description: 'Starbucks - morning lattes' },
    { date: getDate(50), category: 'Restaurants', amount: -85, description: 'Olive Garden - date night' },
    { date: getDate(48), category: 'Groceries', amount: -420, description: 'Safeway - weekly groceries' },
    { date: getDate(45), category: 'Fast Food', amount: -38, description: 'Five Guys - burgers and fries' },
    { date: getDate(42), category: 'Pizza', amount: -45, description: 'Pizza Hut - delivery order' },
    { date: getDate(40), category: 'Coffee', amount: -32, description: 'Local cafe - espresso drinks' },
    { date: getDate(38), category: 'Restaurants', amount: -120, description: 'IHOP - family brunch' },
    { date: getDate(35), category: 'Groceries', amount: -480, description: 'Trader Joes - weekly shopping' },
    { date: getDate(32), category: 'Fast Food', amount: -32, description: 'Panera - soup and sandwich' },
    { date: getDate(28), category: 'Pizza', amount: -40, description: 'Local pizzeria - takeout' },
    { date: getDate(25), category: 'Groceries', amount: -465, description: 'Kroger - weekly groceries' },
    { date: getDate(22), category: 'Coffee', amount: -30, description: 'Starbucks - coffee runs' },
    { date: getDate(20), category: 'Restaurants', amount: -95, description: 'Red Lobster - dinner' },
    { date: getDate(18), category: 'Fast Food', amount: -36, description: 'Taco Bell - quick lunch' },
    { date: getDate(15), category: 'Groceries', amount: -440, description: 'Wegmans - weekly shopping' },
    { date: getDate(12), category: 'Pizza', amount: -48, description: 'Papa Johns - game night' },
    { date: getDate(10), category: 'Coffee', amount: -25, description: 'Dunkin - afternoon coffee' },
    { date: getDate(8), category: 'Restaurants', amount: -110, description: 'Cheesecake Factory - birthday' },
    { date: getDate(5), category: 'Groceries', amount: -470, description: 'Whole Foods - organic produce' },
    { date: getDate(3), category: 'Fast Food', amount: -34, description: 'Subway - 6-inch sub' },

    // Entertainment
    { date: getDate(54), category: 'Streaming', amount: -45, description: 'Netflix + Spotify Premium' },
    { date: getDate(48), category: 'Movies', amount: -60, description: 'AMC - movie tickets and snacks' },
    { date: getDate(38), category: 'Games', amount: -70, description: 'Steam - Baldurs Gate 3' },
    { date: getDate(30), category: 'Concerts', amount: -150, description: 'Ticketmaster - concert tickets' },
    { date: getDate(24), category: 'Streaming', amount: -45, description: 'Monthly subscriptions' },
    { date: getDate(18), category: 'Movies', amount: -55, description: 'Regal Cinema - movie night' },
    { date: getDate(10), category: 'Games', amount: -80, description: 'Xbox Game Pass Ultimate' },
    { date: getDate(5), category: 'Concerts', amount: -120, description: 'Local venue - live show' },
  ];

  transactions.push(...incomeTransactions, ...expenseTransactions);

  return transactions;
}

// Sample categories matching the desired Sankey structure
export function getSampleCategories(): Category[] {
  return [
    // Income categories (these will be the source nodes on the left)
    { category: 'Primary Salary', group: 'Income', type: 'Income', hideFromReports: false },
    { category: 'Side Business', group: 'Income', type: 'Income', hideFromReports: false },
    { category: 'Reimbursements', group: 'Income', type: 'Income', hideFromReports: false },

    // Bills group
    { category: 'Gas', group: 'Bills', type: 'Expense', hideFromReports: false },
    { category: 'Electric', group: 'Bills', type: 'Expense', hideFromReports: false },
    { category: 'Water', group: 'Bills', type: 'Expense', hideFromReports: false },
    { category: 'Internet', group: 'Bills', type: 'Expense', hideFromReports: false },
    { category: 'Phone', group: 'Bills', type: 'Expense', hideFromReports: false },

    // Investments group
    { category: 'Stocks', group: 'Investments', type: 'Expense', hideFromReports: false },
    { category: 'Crypto', group: 'Investments', type: 'Expense', hideFromReports: false },
    { category: 'Real Estate', group: 'Investments', type: 'Expense', hideFromReports: false },
    { category: '401k', group: 'Investments', type: 'Expense', hideFromReports: false },

    // Shopping group
    { category: 'Clothing', group: 'Shopping', type: 'Expense', hideFromReports: false },
    { category: 'Electronics', group: 'Shopping', type: 'Expense', hideFromReports: false },
    { category: 'Home Goods', group: 'Shopping', type: 'Expense', hideFromReports: false },
    { category: 'Gifts', group: 'Shopping', type: 'Expense', hideFromReports: false },

    // Food & Drink group
    { category: 'Fast Food', group: 'Food & Drink', type: 'Expense', hideFromReports: false },
    { category: 'Pizza', group: 'Food & Drink', type: 'Expense', hideFromReports: false },
    { category: 'Groceries', group: 'Food & Drink', type: 'Expense', hideFromReports: false },
    { category: 'Coffee', group: 'Food & Drink', type: 'Expense', hideFromReports: false },
    { category: 'Restaurants', group: 'Food & Drink', type: 'Expense', hideFromReports: false },

    // Entertainment group
    { category: 'Movies', group: 'Entertainment', type: 'Expense', hideFromReports: false },
    { category: 'Streaming', group: 'Entertainment', type: 'Expense', hideFromReports: false },
    { category: 'Games', group: 'Entertainment', type: 'Expense', hideFromReports: false },
    { category: 'Concerts', group: 'Entertainment', type: 'Expense', hideFromReports: false },
  ];
}
