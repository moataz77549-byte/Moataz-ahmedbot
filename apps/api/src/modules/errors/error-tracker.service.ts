import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CacheService } from '../../common/redis/cache.service';
import { ErrorCode, ApiResponse } from '../../common/types/api-response.types';

export interface ErrorEvent {
  userId?: string;
  provider?: string;
  model?: string;
  errorCode: ErrorCode;
  message: string;
  stack?: string;
  latency?: number;
  requestId?: string;
  retryable: boolean;
  metadata?: Record<string, any>;
}

@Injectable()
export class ErrorTrackerService {
  private readonly logger = new Logger(ErrorTrackerService.name);

  constructor(
    private prisma: PrismaService,
    private cache: CacheService,
  ) {}

  async track(event: ErrorEvent): Promise<void> {
    this.logger.warn(
      `[${event.errorCode}] ${event.message} — provider: ${event.provider ?? 'n/a'}, model: ${event.model ?? 'n/a'}`,
    );

    // Increment error counter in Redis for real-time dashboards
    const today = new Date().toISOString().split('T')[0];
    await this.cache.hincrby(`errors:daily:${today}`, event.errorCode, 1);
    if (event.provider) {
      await this.cache.hincrby(`errors:provider:${event.provider}`, event.errorCode, 1);
    }

    // Persist to DB if prisma is connected (non-blocking)
    this.persistError(event).catch((err) =>
      this.logger.error('Failed to persist error event', err),
    );
  }

  private async persistError(event: ErrorEvent): Promise<void> {
    try {
      // Use aiUsageLog table for error storage with status=error
      await this.prisma.aiUsageLog.create({
        data: {
          userId: event.userId ?? 'system',
          providerId: event.provider
            ? (await this.prisma.aiProvider.findUnique({ where: { name: event.provider } }))?.id ?? 'unknown'
            : 'unknown',
          modelId: 'unknown',
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
          cost: 0,
          latency: event.latency ?? 0,
          status: 'error',
        },
      });
    } catch {
      // Silently fail — error tracking should never crash the app
    }
  }

  async getErrorStats(period: 'today' | 'provider' = 'today', key?: string): Promise<Record<string, string>> {
    const today = new Date().toISOString().split('T')[0];
    const cacheKey = period === 'today' ? `errors:daily:${today}` : `errors:provider:${key ?? ''}`;
    return this.cache.hgetall(cacheKey);
  }

  classifyHttpError(status: number): { errorCode: ErrorCode; retryable: boolean } {
    switch (true) {
      case status === 401:
        return { errorCode: ErrorCode.PROVIDER_AUTH_FAILED, retryable: false };
      case status === 403:
        return { errorCode: ErrorCode.USER_NOT_AUTHORIZED, retryable: false };
      case status === 429:
        return { errorCode: ErrorCode.PROVIDER_RATE_LIMITED, retryable: true };
      case status === 503:
        return { errorCode: ErrorCode.PROVIDER_UNAVAILABLE, retryable: true };
      case status >= 500:
        return { errorCode: ErrorCode.INTERNAL_ERROR, retryable: true };
      case status >= 400:
        return { errorCode: ErrorCode.USER_INVALID_REQUEST, retryable: false };
      default:
        return { errorCode: ErrorCode.INTERNAL_ERROR, retryable: true };
    }
  }
}
