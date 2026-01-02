/**
 * Centralized error handling utilities
 */

export interface AppError {
  message: string;
  userMessage: string;
  code?: string;
  details?: unknown;
  retryable?: boolean;
}

/**
 * Parse and normalize errors from various sources
 */
export function normalizeError(error: unknown): AppError {
  // Already an AppError
  if (isAppError(error)) {
    return error;
  }

  // Standard Error object
  if (error instanceof Error) {
    return {
      message: error.message,
      userMessage: getUserFriendlyMessage(error.message),
      retryable: isRetryableError(error.message),
    };
  }

  // String error
  if (typeof error === 'string') {
    return {
      message: error,
      userMessage: getUserFriendlyMessage(error),
      retryable: isRetryableError(error),
    };
  }

  // Unknown error type
  return {
    message: 'An unknown error occurred',
    userMessage: 'Something went wrong. Please try again.',
    retryable: true,
  };
}

function isAppError(error: unknown): error is AppError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    'userMessage' in error
  );
}

/**
 * Convert technical error messages to user-friendly ones
 */
function getUserFriendlyMessage(technicalMessage: string): string {
  const lowerMessage = technicalMessage.toLowerCase();

  // Network errors
  if (lowerMessage.includes('network') || lowerMessage.includes('fetch failed')) {
    return 'Unable to connect to the server. Please check your internet connection and try again.';
  }

  if (lowerMessage.includes('timeout')) {
    return 'The request took too long. Please try again.';
  }

  // Authentication errors
  if (lowerMessage.includes('not authenticated') || lowerMessage.includes('unauthorized')) {
    return 'Please sign in again to continue.';
  }

  if (lowerMessage.includes('permission denied') || lowerMessage.includes('forbidden')) {
    return 'You do not have permission to perform this action.';
  }

  // Google Sheets specific errors
  if (lowerMessage.includes('spreadsheet') || lowerMessage.includes('sheet')) {
    if (lowerMessage.includes('not found')) {
      return 'Unable to find the specified Google Sheet. Please check the URL and try again.';
    }
    if (lowerMessage.includes('access')) {
      return 'Unable to access Google Sheets. Please grant the necessary permissions.';
    }
    return 'There was a problem accessing your Google Sheet. Please try again.';
  }

  // Data parsing errors
  if (lowerMessage.includes('parse') || lowerMessage.includes('invalid')) {
    return 'The data format is incorrect. Please check your Google Sheet structure.';
  }

  // Database errors
  if (lowerMessage.includes('database') || lowerMessage.includes('query')) {
    return 'Database error occurred. Please try again later.';
  }

  // Rate limiting
  if (lowerMessage.includes('rate limit') || lowerMessage.includes('too many requests')) {
    return 'Too many requests. Please wait a moment and try again.';
  }

  // Generic fallback
  return 'Something went wrong. Please try again.';
}

/**
 * Determine if an error is retryable
 */
function isRetryableError(message: string): boolean {
  const lowerMessage = message.toLowerCase();

  // Non-retryable errors
  if (
    lowerMessage.includes('not found') ||
    lowerMessage.includes('invalid') ||
    lowerMessage.includes('forbidden') ||
    lowerMessage.includes('permission denied')
  ) {
    return false;
  }

  // Retryable errors
  if (
    lowerMessage.includes('network') ||
    lowerMessage.includes('timeout') ||
    lowerMessage.includes('rate limit') ||
    lowerMessage.includes('server error') ||
    lowerMessage.includes('503') ||
    lowerMessage.includes('502')
  ) {
    return true;
  }

  // Default to retryable for unknown errors
  return true;
}

/**
 * Retry a function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    initialDelay?: number;
    maxDelay?: number;
    onRetry?: (attempt: number, error: AppError) => void;
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    onRetry,
  } = options;

  let lastError: AppError | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = normalizeError(error);

      // Don't retry if error is not retryable or we've exhausted retries
      if (!lastError.retryable || attempt === maxRetries) {
        throw lastError;
      }

      // Calculate delay with exponential backoff
      const delay = Math.min(initialDelay * Math.pow(2, attempt), maxDelay);

      // Notify caller of retry
      if (onRetry) {
        onRetry(attempt + 1, lastError);
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  // This should never be reached, but TypeScript needs it
  throw lastError || new Error('Retry failed');
}

/**
 * Log errors to console in development
 */
export function logError(error: AppError, context?: string): void {
  if (process.env.NODE_ENV === 'development') {
    console.error(`[Error${context ? ` - ${context}` : ''}]:`, {
      message: error.message,
      userMessage: error.userMessage,
      code: error.code,
      details: error.details,
      retryable: error.retryable,
    });
  }
}
