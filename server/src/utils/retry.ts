import { logger } from './logger';

export interface RetryOptions {
  maxAttempts?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  backoffFactor?: number;
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxAttempts: 3,
  initialDelayMs: 500,
  maxDelayMs: 10000,
  backoffFactor: 2,
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {},
  context = 'operation'
): Promise<T> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= opts.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const isRetryable = isRetryableError(error);
      
      if (!isRetryable || attempt === opts.maxAttempts) {
        throw error;
      }

      const delay = Math.min(
        opts.initialDelayMs * Math.pow(opts.backoffFactor, attempt - 1),
        opts.maxDelayMs
      );
      
      logger.warn(`[Retry] ${context} attempt ${attempt} failed, retrying in ${delay}ms`, {
        error: error.message
      });
      
      await sleep(delay);
    }
  }

  throw lastError;
}

function isRetryableError(error: any): boolean {
  // Retry on network errors and 5xx server errors
  if (!error.status) return true; // Network error
  return error.status >= 500 && error.status < 600;
}
