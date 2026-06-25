import { Injectable } from '@nestjs/common';
import { CacheService } from '../../common/redis/cache.service';
import { PrismaService } from '../../common/prisma.service';
import { CostTrackerService } from './cost-tracker.service';

export interface UsageMetrics {
  totalRequests: number;
  totalTokens: number;
  totalCost: number;
  avgLatency: number;
  errorRate: number;
  topProviders: Array<{ provider: string; requests: number; cost: number }>;
  topModels: Array<{ model: string; requests: number; tokens: number }>;
  dailyBreakdown: Array<{ date: string; requests: number; tokens: number; cost: number }>;
}

@Injectable()
export class AnalyticsService {
  constructor(
    private prisma: PrismaService,
    private cache: CacheService,
    private costTracker: CostTrackerService,
  ) {}

  async trackRequest(data: {
    userId: string;
    provider: string;
    model: string;
    promptTokens: number;
    completionTokens: number;
    latency: number;
    success: boolean;
  }): Promise<void> {
    const today = new Date().toISOString().split('T')[0];
    const cost = this.costTracker.calculateCost(data.model, data.promptTokens, data.completionTokens);

    // Track in Redis (real-time)
    const prefix = `analytics:${today}`;
    await Promise.all([
      this.cache.hincrby(prefix, 'requests', 1),
      this.cache.hincrby(prefix, 'tokens', data.promptTokens + data.completionTokens),
      this.cache.hincrbyfloat(prefix, 'latency_sum', data.latency),
      ...(data.success ? [] : [this.cache.hincrby(prefix, 'errors', 1)]),
      this.cache.hincrby(`analytics:provider:${data.provider}:${today}`, 'requests', 1),
      this.cache.hincrby(`analytics:model:${data.model}:${today}`, 'requests', 1),
      this.cache.hincrby(`analytics:model:${data.model}:${today}`, 'tokens', data.promptTokens + data.completionTokens),
    ]);

    // Track cost
    await this.costTracker.trackCost(data.userId, data.provider, data.model, cost);
  }

  async getDailyMetrics(date?: string): Promise<Record<string, string>> {
    const day = date ?? new Date().toISOString().split('T')[0];
    return this.cache.hgetall(`analytics:${day}`);
  }

  async getUsageSummary(userId?: string): Promise<UsageMetrics> {
    const today = new Date().toISOString().split('T')[0];
    const daily = await this.cache.hgetall(`analytics:${today}`);

    const requests = parseInt(daily.requests ?? '0', 10);
    const tokens = parseInt(daily.tokens ?? '0', 10);
    const latencySum = parseFloat(daily.latency_sum ?? '0');
    const errors = parseInt(daily.errors ?? '0', 10);
    const cost = await this.costTracker.getGlobalDailyCost();

    const providerBreakdown = await this.costTracker.getProviderCostBreakdown();

    return {
      totalRequests: requests,
      totalTokens: tokens,
      totalCost: cost,
      avgLatency: requests > 0 ? Math.round(latencySum / requests) : 0,
      errorRate: requests > 0 ? Math.round((errors / requests) * 100) / 100 : 0,
      topProviders: Object.entries(providerBreakdown).map(([provider, cost]) => ({
        provider,
        requests: 0, // Would need per-provider request count
        cost,
      })),
      topModels: [],
      dailyBreakdown: [],
    };
  }

  async getUserAnalytics(userId: string) {
    const dailyCost = await this.costTracker.getUserCost(userId, 'daily');
    const monthlyCost = await this.costTracker.getUserCost(userId, 'monthly');

    // Get from DB for historical data
    const logs = await this.prisma.aiUsageLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    const totalTokens = logs.reduce((sum, l) => sum + (l.totalTokens ?? 0), 0);
    const totalRequests = logs.length;
    const avgLatency =
      totalRequests > 0
        ? Math.round(logs.reduce((sum, l) => sum + (l.latency ?? 0), 0) / totalRequests)
        : 0;

    return {
      dailyCost,
      monthlyCost,
      totalTokens,
      totalRequests,
      avgLatency,
      recentLogs: logs.slice(0, 10),
    };
  }
}
