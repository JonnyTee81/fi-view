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

  // Expense transactions
  const expenseTransactions = [
    // Taxes
    { date: getDate(58), category: 'Federal Tax', amount: -4500, description: 'Federal income tax' },
    { date: getDate(55), category: 'State Tax', amount: -1000, description: 'State income tax' },
    { date: getDate(28), category: 'Federal Tax', amount: -4500, description: 'Federal income tax' },
    { date: getDate(25), category: 'State Tax', amount: -1000, description: 'State income tax' },
    { date: getDate(3), category: 'Federal Tax', amount: -4500, description: 'Federal income tax' },
    { date: getDate(1), category: 'State Tax', amount: -1000, description: 'State income tax' },

    // Housing
    { date: getDate(58), category: 'Rent', amount: -2800, description: 'Monthly rent' },
    { date: getDate(55), category: 'Utilities', amount: -200, description: 'Electric and water' },
    { date: getDate(50), category: 'Internet', amount: -80, description: 'Internet service' },
    { date: getDate(45), category: 'Home Maintenance', amount: -120, description: 'Repairs' },
    { date: getDate(28), category: 'Rent', amount: -2800, description: 'Monthly rent' },
    { date: getDate(25), category: 'Utilities', amount: -200, description: 'Electric and water' },
    { date: getDate(20), category: 'Internet', amount: -80, description: 'Internet service' },
    { date: getDate(3), category: 'Rent', amount: -2800, description: 'Monthly rent' },
    { date: getDate(1), category: 'Utilities', amount: -200, description: 'Electric and water' },

    // Savings
    { date: getDate(57), category: 'Emergency Fund', amount: -1500, description: 'Monthly savings' },
    { date: getDate(55), category: '401k', amount: -1000, description: 'Retirement contribution' },
    { date: getDate(50), category: 'Investment', amount: -300, description: 'Index fund purchase' },
    { date: getDate(27), category: 'Emergency Fund', amount: -1500, description: 'Monthly savings' },
    { date: getDate(25), category: '401k', amount: -1000, description: 'Retirement contribution' },
    { date: getDate(4), category: 'Emergency Fund', amount: -1500, description: 'Monthly savings' },
    { date: getDate(2), category: '401k', amount: -1000, description: 'Retirement contribution' },

    // Food
    { date: getDate(58), category: 'Groceries', amount: -600, description: 'Weekly shopping' },
    { date: getDate(52), category: 'Groceries', amount: -550, description: 'Weekly shopping' },
    { date: getDate(45), category: 'Groceries', amount: -580, description: 'Weekly shopping' },
    { date: getDate(40), category: 'Dining Out', amount: -250, description: 'Restaurants' },
    { date: getDate(35), category: 'Groceries', amount: -620, description: 'Weekly shopping' },
    { date: getDate(28), category: 'Groceries', amount: -600, description: 'Weekly shopping' },
    { date: getDate(22), category: 'Dining Out', amount: -280, description: 'Restaurants' },
    { date: getDate(15), category: 'Groceries', amount: -590, description: 'Weekly shopping' },
    { date: getDate(8), category: 'Groceries', amount: -610, description: 'Weekly shopping' },
    { date: getDate(5), category: 'Dining Out', amount: -220, description: 'Restaurants' },

    // Transportation
    { date: getDate(56), category: 'Gas', amount: -180, description: 'Gas station' },
    { date: getDate(48), category: 'Car Insurance', amount: -150, description: 'Monthly insurance' },
    { date: getDate(42), category: 'Gas', amount: -190, description: 'Gas station' },
    { date: getDate(35), category: 'Car Maintenance', amount: -120, description: 'Oil change' },
    { date: getDate(26), category: 'Gas', amount: -180, description: 'Gas station' },
    { date: getDate(18), category: 'Car Insurance', amount: -150, description: 'Monthly insurance' },
    { date: getDate(12), category: 'Gas', amount: -170, description: 'Gas station' },

    // Insurance
    { date: getDate(55), category: 'Health Insurance', amount: -400, description: 'Monthly premium' },
    { date: getDate(52), category: 'Life Insurance', amount: -80, description: 'Monthly premium' },
    { date: getDate(48), category: 'Dental Insurance', amount: -50, description: 'Monthly premium' },
    { date: getDate(25), category: 'Health Insurance', amount: -400, description: 'Monthly premium' },
    { date: getDate(22), category: 'Life Insurance', amount: -80, description: 'Monthly premium' },
    { date: getDate(18), category: 'Dental Insurance', amount: -50, description: 'Monthly premium' },

    // Healthcare
    { date: getDate(45), category: 'Doctor Visit', amount: -120, description: 'Co-pay' },
    { date: getDate(40), category: 'Pharmacy', amount: -50, description: 'Prescriptions' },
    { date: getDate(30), category: 'Pharmacy', amount: -45, description: 'Prescriptions' },
    { date: getDate(15), category: 'Dentist', amount: -150, description: 'Cleaning' },

    // Entertainment
    { date: getDate(54), category: 'Streaming Services', amount: -45, description: 'Netflix, Spotify' },
    { date: getDate(48), category: 'Movies', amount: -60, description: 'Cinema tickets' },
    { date: getDate(38), category: 'Hobbies', amount: -120, description: 'Photography equipment' },
    { date: getDate(24), category: 'Streaming Services', amount: -45, description: 'Netflix, Spotify' },
    { date: getDate(18), category: 'Concert', amount: -150, description: 'Concert tickets' },
    { date: getDate(10), category: 'Games', amount: -70, description: 'Video games' },
  ];

  transactions.push(...incomeTransactions, ...expenseTransactions);

  return transactions;
}

// Sample categories matching the mockup design
export function getSampleCategories(): Category[] {
  return [
    // Income categories
    { category: 'Primary Salary', group: 'Employment Income', type: 'Income', hideFromReports: false },
    { category: 'Side Business', group: 'Business Income', type: 'Income', hideFromReports: false },
    { category: 'Reimbursements', group: 'Other Income', type: 'Income', hideFromReports: false },

    // Tax categories
    { category: 'Federal Tax', group: 'Taxes', type: 'Expense', hideFromReports: false },
    { category: 'State Tax', group: 'Taxes', type: 'Expense', hideFromReports: false },

    // Housing categories
    { category: 'Rent', group: 'Housing', type: 'Expense', hideFromReports: false },
    { category: 'Utilities', group: 'Housing', type: 'Expense', hideFromReports: false },
    { category: 'Internet', group: 'Housing', type: 'Expense', hideFromReports: false },
    { category: 'Home Maintenance', group: 'Housing', type: 'Expense', hideFromReports: false },

    // Savings categories
    { category: 'Emergency Fund', group: 'Savings', type: 'Expense', hideFromReports: false },
    { category: '401k', group: 'Savings', type: 'Expense', hideFromReports: false },
    { category: 'Investment', group: 'Savings', type: 'Expense', hideFromReports: false },

    // Food categories
    { category: 'Groceries', group: 'Food', type: 'Expense', hideFromReports: false },
    { category: 'Dining Out', group: 'Food', type: 'Expense', hideFromReports: false },

    // Transportation categories
    { category: 'Gas', group: 'Transportation', type: 'Expense', hideFromReports: false },
    { category: 'Car Insurance', group: 'Transportation', type: 'Expense', hideFromReports: false },
    { category: 'Car Maintenance', group: 'Transportation', type: 'Expense', hideFromReports: false },

    // Insurance categories
    { category: 'Health Insurance', group: 'Insurance', type: 'Expense', hideFromReports: false },
    { category: 'Life Insurance', group: 'Insurance', type: 'Expense', hideFromReports: false },
    { category: 'Dental Insurance', group: 'Insurance', type: 'Expense', hideFromReports: false },

    // Healthcare categories
    { category: 'Doctor Visit', group: 'Healthcare', type: 'Expense', hideFromReports: false },
    { category: 'Pharmacy', group: 'Healthcare', type: 'Expense', hideFromReports: false },
    { category: 'Dentist', group: 'Healthcare', type: 'Expense', hideFromReports: false },

    // Entertainment categories
    { category: 'Streaming Services', group: 'Entertainment', type: 'Expense', hideFromReports: false },
    { category: 'Movies', group: 'Entertainment', type: 'Expense', hideFromReports: false },
    { category: 'Hobbies', group: 'Entertainment', type: 'Expense', hideFromReports: false },
    { category: 'Concert', group: 'Entertainment', type: 'Expense', hideFromReports: false },
    { category: 'Games', group: 'Entertainment', type: 'Expense', hideFromReports: false },
  ];
}
