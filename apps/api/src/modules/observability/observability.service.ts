import { Injectable, Logger } from '@nestjs/common';
import { CacheService } from '../../common/redis/cache.service';
import { HealthMonitorService } from '../router/health-monitor.service';
import { ErrorTrackerService } from '../errors/error-tracker.service';

export interface PlatformMetrics {
  timestamp: string;
  requests: { total: number; success: number; error: number; rps: number };
  latency: { avg: number; p95: number };
  tokens: { total: number; perMinute: number };
  cost: { today: number; thisMonth: number };
  providers: Array<{ name: string; status: string; latency: number; failures: number }>;
  errors: Record<string, number>;
  queue: { pending: number; running: number };
}

@Injectable()
export class ObservabilityService {
  private readonly logger = new Logger(ObservabilityService.name);
  private latencyBuckets: number[] = [];

  constructor(
    private cache: CacheService,
    private healthMonitor: HealthMonitorService,
    private errorTracker: ErrorTrackerService,
  ) {}

  async recordLatency(latency: number): Promise<void> {
    this.latencyBuckets.push(latency);
    if (this.latencyBuckets.length > 1000) {
      this.latencyBuckets = this.latencyBuckets.slice(-1000);
    }

    // Track in Redis sliding window (last 5 minutes)
    const bucket = Math.floor(Date.now() / 60_000).toString();
    await this.cache.hincrby(`latency:buckets`, bucket, latency);
    await this.cache.expire(`latency:buckets`, 600);
  }

  getP95Latency(): number {
    if (this.latencyBuckets.length === 0) return 0;
    const sorted = [...this.latencyBuckets].sort((a, b) => a - b);
    const idx = Math.floor(sorted.length * 0.95);
    return sorted[idx] ?? 0;
  }

  getAvgLatency(): number {
    if (this.latencyBuckets.length === 0) return 0;
    return Math.round(
      this.latencyBuckets.reduce((a, b) => a + b, 0) / this.latencyBuckets.length,
    );
  }

  async getMetrics(): Promise<PlatformMetrics> {
    const today = new Date().toISOString().split('T')[0];
    const dailyStats = await this.cache.hgetall(`analytics:${today}`);
    const errorStats = await this.errorTracker.getErrorStats('today');
    const providerHealth = this.healthMonitor.getAllHealth();
    const queuePending = await this.cache.llen('tasks:queue:pending');
    const queueRunning = await this.cache.llen('tasks:running');
    const costRaw = await this.cache.hget(`cost:global:${today}`, 'total');

    const totalRequests = parseInt(dailyStats.requests ?? '0', 10);
    const totalErrors = parseInt(dailyStats.errors ?? '0', 10);
    const totalTokens = parseInt(dailyStats.tokens ?? '0', 10);

    return {
      timestamp: new Date().toISOString(),
      requests: {
        total: totalRequests,
        success: totalRequests - totalErrors,
        error: totalErrors,
        rps: 0,
      },
      latency: {
        avg: this.getAvgLatency(),
        p95: this.getP95Latency(),
      },
      tokens: {
        total: totalTokens,
        perMinute: 0,
      },
      cost: {
        today: parseFloat(costRaw ?? '0'),
        thisMonth: 0,
      },
      providers: providerHealth.map((h) => ({
        name: h.provider,
        status: h.status,
        latency: h.latency,
        failures: h.consecutiveFailures,
      })),
      errors: Object.fromEntries(
        Object.entries(errorStats).map(([k, v]) => [k, parseInt(v, 10)]),
      ),
      queue: { pending: queuePending, running: queueRunning },
    };
  }
}
