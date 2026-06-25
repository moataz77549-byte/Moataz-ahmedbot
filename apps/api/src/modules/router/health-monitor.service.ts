import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CacheService } from '../../common/redis/cache.service';
import { AiProviderType } from '../ai-gateway/types';
import axios from 'axios';

export type HealthStatus = 'healthy' | 'degraded' | 'down' | 'unknown';

export interface ProviderHealth {
  provider: AiProviderType;
  status: HealthStatus;
  latency: number;
  lastChecked: string;
  consecutiveFailures: number;
  errorMessage?: string;
}

const HEALTH_CHECK_URLS: Partial<Record<AiProviderType, string>> = {
  [AiProviderType.OPENAI]: 'https://api.openai.com/v1/models',
  [AiProviderType.ANTHROPIC]: 'https://api.anthropic.com/v1/models',
  [AiProviderType.GEMINI]: 'https://generativelanguage.googleapis.com/v1beta/models',
  [AiProviderType.GROQ]: 'https://api.groq.com/openai/v1/models',
  [AiProviderType.DEEPSEEK]: 'https://api.deepseek.com/models',
  [AiProviderType.OPENROUTER]: 'https://openrouter.ai/api/v1/models',
  [AiProviderType.NVIDIA]: 'https://integrate.api.nvidia.com/v1/models',
};

@Injectable()
export class HealthMonitorService implements OnModuleInit {
  private readonly logger = new Logger(HealthMonitorService.name);
  private healthMap = new Map<AiProviderType, ProviderHealth>();
  private intervalRef: NodeJS.Timeout | null = null;

  constructor(private cache: CacheService) {}

  onModuleInit() {
    // Initialize all providers as unknown
    for (const provider of Object.values(AiProviderType)) {
      this.healthMap.set(provider as AiProviderType, {
        provider: provider as AiProviderType,
        status: 'unknown',
        latency: 0,
        lastChecked: new Date().toISOString(),
        consecutiveFailures: 0,
      });
    }

    // Run health checks every 60 seconds
    this.intervalRef = setInterval(() => this.runHealthChecks(), 60_000);
    // Run immediately on startup
    setTimeout(() => this.runHealthChecks(), 3000);
  }

  async runHealthChecks(): Promise<void> {
    const providers = Object.values(AiProviderType) as AiProviderType[];
    await Promise.allSettled(providers.map((p) => this.checkProvider(p)));
  }

  private async checkProvider(provider: AiProviderType): Promise<void> {
    const url = HEALTH_CHECK_URLS[provider];
    const apiKeyEnv = `${provider.toUpperCase()}_API_KEY`;
    const apiKey = process.env[apiKeyEnv];

    if (!url || !apiKey) {
      this.updateHealth(provider, { status: 'unknown', latency: 0, errorMessage: 'No API key configured' });
      return;
    }

    const start = Date.now();
    try {
      await axios.get(url, {
        headers: { Authorization: `Bearer ${apiKey}` },
        timeout: 5000,
      });
      const latency = Date.now() - start;
      this.updateHealth(provider, { status: latency < 2000 ? 'healthy' : 'degraded', latency });
    } catch (err: any) {
      const latency = Date.now() - start;
      const status = err?.response?.status === 401 ? 'healthy' : 'down'; // 401 means API is up but key is wrong
      this.updateHealth(provider, {
        status,
        latency,
        errorMessage: err?.message ?? 'Unknown error',
      });
    }
  }

  private updateHealth(
    provider: AiProviderType,
    update: Partial<ProviderHealth>,
  ): void {
    const current = this.healthMap.get(provider)!;
    const consecutiveFailures =
      update.status === 'down'
        ? (current.consecutiveFailures ?? 0) + 1
        : 0;

    const health: ProviderHealth = {
      ...current,
      ...update,
      consecutiveFailures,
      lastChecked: new Date().toISOString(),
    };
    this.healthMap.set(provider, health);

    // Persist to Redis
    this.cache
      .set(`health:provider:${provider}`, JSON.stringify(health), { ttl: 300 })
      .catch(() => {});
  }

  getHealth(provider: AiProviderType): ProviderHealth {
    return (
      this.healthMap.get(provider) ?? {
        provider,
        status: 'unknown',
        latency: 0,
        lastChecked: new Date().toISOString(),
        consecutiveFailures: 0,
      }
    );
  }

  getAllHealth(): ProviderHealth[] {
    return Array.from(this.healthMap.values());
  }

  isHealthy(provider: AiProviderType): boolean {
    const h = this.healthMap.get(provider);
    return h?.status === 'healthy' || h?.status === 'degraded';
  }
}
