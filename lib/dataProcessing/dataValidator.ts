export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function validateTransactions(data: unknown[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check if data exists
  if (!data || data.length === 0) {
    errors.push('No transaction data found');
    return { valid: false, errors, warnings };
  }

  // Check required columns
  const requiredColumns = ['Date', 'Category', 'Amount'];
  const firstRow = data[0] as Record<string, unknown>;
  const missingColumns = requiredColumns.filter(col => !(col in firstRow));

  if (missingColumns.length > 0) {
    errors.push(`Missing required columns: ${missingColumns.join(', ')}`);
  }

  // Validate data types (sample first 10 rows)
  const sampleSize = Math.min(10, data.length);
  for (let i = 0; i < sampleSize; i++) {
    const row = data[i] as Record<string, unknown>;

    if (row.Date && isNaN(Date.parse(row.Date as string))) {
      errors.push(`Invalid date at row ${i + 2}: ${row.Date}`);
    }

    if (row.Amount && isNaN(parseFloat(row.Amount as string))) {
      errors.push(`Invalid amount at row ${i + 2}: ${row.Amount}`);
    }

    if (!row.Category || (row.Category as string).trim() === '') {
      warnings.push(`Empty category at row ${i + 2}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateCategories(data: unknown[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check if data exists
  if (!data || data.length === 0) {
    errors.push('No category data found');
    return { valid: false, errors, warnings };
  }

  // Check required columns
  const requiredColumns = ['Category', 'Group', 'Type'];
  const firstRow = data[0] as Record<string, unknown>;
  const missingColumns = requiredColumns.filter(col => !(col in firstRow));

  if (missingColumns.length > 0) {
    errors.push(`Missing required columns: ${missingColumns.join(', ')}`);
  }

  // Validate data types (sample first 10 rows)
  const sampleSize = Math.min(10, data.length);
  for (let i = 0; i < sampleSize; i++) {
    const row = data[i] as Record<string, unknown>;

    if (!row.Category || (row.Category as string).trim() === '') {
      errors.push(`Empty category at row ${i + 2}`);
    }

    if (!row.Group || (row.Group as string).trim() === '') {
      errors.push(`Empty group at row ${i + 2}`);
    }

    const type = (row.Type as string)?.trim();
    if (type && type !== 'Income' && type !== 'Expense') {
      errors.push(`Invalid type at row ${i + 2}: ${type} (must be "Income" or "Expense")`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
