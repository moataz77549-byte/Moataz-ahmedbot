export enum ErrorCode {
  // Provider errors
  PROVIDER_UNAVAILABLE = 'PROVIDER_UNAVAILABLE',
  PROVIDER_QUOTA_EXCEEDED = 'PROVIDER_QUOTA_EXCEEDED',
  PROVIDER_AUTH_FAILED = 'PROVIDER_AUTH_FAILED',
  PROVIDER_RATE_LIMITED = 'PROVIDER_RATE_LIMITED',
  PROVIDER_TIMEOUT = 'PROVIDER_TIMEOUT',
  PROVIDER_CIRCUIT_OPEN = 'PROVIDER_CIRCUIT_OPEN',
  PROVIDER_MODEL_NOT_FOUND = 'PROVIDER_MODEL_NOT_FOUND',

  // User errors
  USER_QUOTA_EXCEEDED = 'USER_QUOTA_EXCEEDED',
  USER_NOT_AUTHORIZED = 'USER_NOT_AUTHORIZED',
  USER_INVALID_REQUEST = 'USER_INVALID_REQUEST',

  // System errors
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  ROUTING_FAILED = 'ROUTING_FAILED',
  FAILOVER_EXHAUSTED = 'FAILOVER_EXHAUSTED',

  // Agent errors
  AGENT_NOT_FOUND = 'AGENT_NOT_FOUND',
  AGENT_EXECUTION_FAILED = 'AGENT_EXECUTION_FAILED',
  AGENT_PERMISSION_DENIED = 'AGENT_PERMISSION_DENIED',
  AGENT_TIMEOUT = 'AGENT_TIMEOUT',

  // Task errors
  TASK_NOT_FOUND = 'TASK_NOT_FOUND',
  TASK_QUEUE_FULL = 'TASK_QUEUE_FULL',
  TASK_EXECUTION_FAILED = 'TASK_EXECUTION_FAILED',

  // Tool errors
  TOOL_NOT_FOUND = 'TOOL_NOT_FOUND',
  TOOL_EXECUTION_FAILED = 'TOOL_EXECUTION_FAILED',
  SANDBOX_EXECUTION_FAILED = 'SANDBOX_EXECUTION_FAILED',
  SANDBOX_TIMEOUT = 'SANDBOX_TIMEOUT',

  // File errors
  FILE_PROCESSING_FAILED = 'FILE_PROCESSING_FAILED',
  FILE_NOT_FOUND = 'FILE_NOT_FOUND',
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',
}

export const RETRYABLE_ERROR_CODES = new Set<ErrorCode>([
  ErrorCode.PROVIDER_UNAVAILABLE,
  ErrorCode.PROVIDER_RATE_LIMITED,
  ErrorCode.PROVIDER_TIMEOUT,
  ErrorCode.PROVIDER_CIRCUIT_OPEN,
  ErrorCode.INTERNAL_ERROR,
  ErrorCode.ROUTING_FAILED,
]);

export interface TokenUsage {
  prompt: number;
  completion: number;
  total: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  provider: string | null;
  model: string | null;
  source: 'cache' | 'live' | 'failover' | null;
  error_code: ErrorCode | null;
  retryable: boolean;
  latency: number;
  tokens: TokenUsage;
  cost: number;
  data?: T;
  error?: string;
  timestamp: string;
}

export function buildSuccessResponse<T>(
  data: T,
  meta: {
    provider: string;
    model: string;
    source?: 'cache' | 'live' | 'failover';
    latency: number;
    tokens?: Partial<TokenUsage>;
    cost?: number;
  },
): ApiResponse<T> {
  return {
    success: true,
    provider: meta.provider,
    model: meta.model,
    source: meta.source ?? 'live',
    error_code: null,
    retryable: false,
    latency: meta.latency,
    tokens: {
      prompt: meta.tokens?.prompt ?? 0,
      completion: meta.tokens?.completion ?? 0,
      total: meta.tokens?.total ?? 0,
    },
    cost: meta.cost ?? 0,
    data,
    timestamp: new Date().toISOString(),
  };
}

export function buildErrorResponse(
  error_code: ErrorCode,
  error: string,
  meta?: {
    provider?: string;
    model?: string;
    latency?: number;
    tokens?: Partial<TokenUsage>;
    cost?: number;
  },
): ApiResponse<null> {
  return {
    success: false,
    provider: meta?.provider ?? null,
    model: meta?.model ?? null,
    source: null,
    error_code,
    retryable: RETRYABLE_ERROR_CODES.has(error_code),
    latency: meta?.latency ?? 0,
    tokens: {
      prompt: meta?.tokens?.prompt ?? 0,
      completion: meta?.tokens?.completion ?? 0,
      total: meta?.tokens?.total ?? 0,
    },
    cost: meta?.cost ?? 0,
    data: null,
    error,
    timestamp: new Date().toISOString(),
  };
}
