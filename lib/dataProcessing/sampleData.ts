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
    { date: getDate(57), category: 'Stocks', amount: -1500, description: 'Index fund purchase' },
    { date: getDate(55), category: 'Crypto', amount: -500, description: 'Bitcoin purchase' },
    { date: getDate(45), category: 'Real Estate', amount: -800, description: 'REIT investment' },
    { date: getDate(27), category: 'Stocks', amount: -1500, description: 'Index fund purchase' },
    { date: getDate(20), category: 'Crypto', amount: -450, description: 'Ethereum purchase' },
    { date: getDate(4), category: 'Stocks', amount: -1500, description: 'Index fund purchase' },

    // Savings
    { date: getDate(52), category: '401k', amount: -1000, description: 'Retirement contribution' },
    { date: getDate(50), category: 'Emergency Fund', amount: -800, description: 'Monthly savings' },
    { date: getDate(25), category: '401k', amount: -1000, description: 'Retirement contribution' },
    { date: getDate(23), category: 'Emergency Fund', amount: -800, description: 'Monthly savings' },
    { date: getDate(2), category: '401k', amount: -1000, description: 'Retirement contribution' },
    { date: getDate(1), category: 'Emergency Fund', amount: -800, description: 'Monthly savings' },

    // Shopping
    { date: getDate(54), category: 'Clothing', amount: -250, description: 'New work clothes' },
    { date: getDate(48), category: 'Electronics', amount: -450, description: 'Wireless headphones' },
    { date: getDate(42), category: 'Home Goods', amount: -180, description: 'Kitchen supplies' },
    { date: getDate(38), category: 'Gifts', amount: -120, description: 'Birthday present' },
    { date: getDate(32), category: 'Clothing', amount: -180, description: 'Shoes' },
    { date: getDate(24), category: 'Electronics', amount: -350, description: 'Tablet accessories' },
    { date: getDate(18), category: 'Home Goods', amount: -95, description: 'Bathroom items' },
    { date: getDate(12), category: 'Gifts', amount: -150, description: 'Anniversary gift' },
    { date: getDate(6), category: 'Clothing', amount: -200, description: 'Winter jacket' },

    // Food & Drink
    { date: getDate(58), category: 'Groceries', amount: -450, description: 'Weekly shopping' },
    { date: getDate(56), category: 'Fast Food', amount: -35, description: 'Chipotle' },
    { date: getDate(54), category: 'Pizza', amount: -42, description: 'Friday night pizza' },
    { date: getDate(52), category: 'Coffee', amount: -28, description: 'Starbucks runs' },
    { date: getDate(50), category: 'Restaurants', amount: -85, description: 'Date night dinner' },
    { date: getDate(48), category: 'Groceries', amount: -420, description: 'Weekly shopping' },
    { date: getDate(45), category: 'Fast Food', amount: -38, description: 'Burger and fries' },
    { date: getDate(42), category: 'Pizza', amount: -45, description: 'Pizza delivery' },
    { date: getDate(40), category: 'Coffee', amount: -32, description: 'Morning coffee' },
    { date: getDate(38), category: 'Restaurants', amount: -120, description: 'Family brunch' },
    { date: getDate(35), category: 'Groceries', amount: -480, description: 'Weekly shopping' },
    { date: getDate(32), category: 'Fast Food', amount: -32, description: 'Lunch break' },
    { date: getDate(28), category: 'Pizza', amount: -40, description: 'Pizza night' },
    { date: getDate(25), category: 'Groceries', amount: -465, description: 'Weekly shopping' },
    { date: getDate(22), category: 'Coffee', amount: -30, description: 'Coffee shop' },
    { date: getDate(20), category: 'Restaurants', amount: -95, description: 'Dinner out' },
    { date: getDate(18), category: 'Fast Food', amount: -36, description: 'Quick lunch' },
    { date: getDate(15), category: 'Groceries', amount: -440, description: 'Weekly shopping' },
    { date: getDate(12), category: 'Pizza', amount: -48, description: 'Game night pizza' },
    { date: getDate(10), category: 'Coffee', amount: -25, description: 'Afternoon coffee' },
    { date: getDate(8), category: 'Restaurants', amount: -110, description: 'Birthday dinner' },
    { date: getDate(5), category: 'Groceries', amount: -470, description: 'Weekly shopping' },
    { date: getDate(3), category: 'Fast Food', amount: -34, description: 'Subway sandwich' },

    // Entertainment
    { date: getDate(54), category: 'Streaming', amount: -45, description: 'Netflix, Spotify' },
    { date: getDate(48), category: 'Movies', amount: -60, description: 'Cinema tickets' },
    { date: getDate(38), category: 'Games', amount: -70, description: 'New video game' },
    { date: getDate(30), category: 'Concerts', amount: -150, description: 'Concert tickets' },
    { date: getDate(24), category: 'Streaming', amount: -45, description: 'Netflix, Spotify' },
    { date: getDate(18), category: 'Movies', amount: -55, description: 'Movie night' },
    { date: getDate(10), category: 'Games', amount: -80, description: 'Game subscription' },
    { date: getDate(5), category: 'Concerts', amount: -120, description: 'Local show' },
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

    // Savings group
    { category: '401k', group: 'Savings', type: 'Expense', hideFromReports: false },
    { category: 'Emergency Fund', group: 'Savings', type: 'Expense', hideFromReports: false },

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
