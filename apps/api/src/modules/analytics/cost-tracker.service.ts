import { Injectable, Logger } from '@nestjs/common';
import { CacheService } from '../../common/redis/cache.service';

// Approximate pricing per 1M tokens (input/output) — updated regularly
const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  'gpt-4o': { input: 5.0, output: 15.0 },
  'gpt-4o-mini': { input: 0.15, output: 0.6 },
  'o1': { input: 15.0, output: 60.0 },
  'o3': { input: 10.0, output: 40.0 },
  'claude-3-5-sonnet-20241022': { input: 3.0, output: 15.0 },
  'claude-3-5-haiku': { input: 0.8, output: 4.0 },
  'gemini-2.0-flash': { input: 0.075, output: 0.3 },
  'gemini-2.5-pro': { input: 1.25, output: 10.0 },
  'llama-3.3-70b-versatile': { input: 0.59, output: 0.79 },
  'deepseek-chat': { input: 0.27, output: 1.1 },
};

@Injectable()
export class CostTrackerService {
  private readonly logger = new Logger(CostTrackerService.name);

  constructor(private cache: CacheService) {}

  /**
   * Calculate cost in USD for a given model and token usage
   */
  calculateCost(model: string, promptTokens: number, completionTokens: number): number {
    const pricing = MODEL_PRICING[model];
    if (!pricing) {
      this.logger.warn(`No pricing data for model: ${model}, using GPT-4o defaults`);
      const fallback = MODEL_PRICING['gpt-4o'];
      return (
        (promptTokens / 1_000_000) * fallback.input +
        (completionTokens / 1_000_000) * fallback.output
      );
    }
    return (
      (promptTokens / 1_000_000) * pricing.input +
      (completionTokens / 1_000_000) * pricing.output
    );
  }

  async trackCost(
    userId: string,
    provider: string,
    model: string,
    cost: number,
  ): Promise<void> {
    const today = new Date().toISOString().split('T')[0];
    const month = today.slice(0, 7); // YYYY-MM

    // Per-user daily + monthly cost
    await this.cache.hincrbyfloat(`cost:user:${userId}:${today}`, 'total', cost);
    await this.cache.hincrbyfloat(`cost:user:${userId}:${month}`, 'total', cost);

    // Per-provider cost
    await this.cache.hincrbyfloat(`cost:provider:${provider}:${today}`, 'total', cost);

    // Per-model cost
    await this.cache.hincrbyfloat(`cost:model:${model}:${today}`, 'total', cost);

    // Global cost
    await this.cache.hincrbyfloat(`cost:global:${today}`, 'total', cost);
  }

  async getUserCost(userId: string, period: 'daily' | 'monthly'): Promise<number> {
    const today = new Date().toISOString().split('T')[0];
    const key = period === 'daily'
      ? `cost:user:${userId}:${today}`
      : `cost:user:${userId}:${today.slice(0, 7)}`;

    const raw = await this.cache.hget(key, 'total');
    return parseFloat(raw ?? '0');
  }

  async getProviderCostBreakdown(): Promise<Record<string, number>> {
    const today = new Date().toISOString().split('T')[0];
    const providers = ['openai', 'anthropic', 'gemini', 'openrouter', 'groq', 'deepseek', 'nvidia'];
    const result: Record<string, number> = {};

    await Promise.all(
      providers.map(async (p) => {
        const raw = await this.cache.hget(`cost:provider:${p}:${today}`, 'total');
        result[p] = parseFloat(raw ?? '0');
      }),
    );

    return result;
  }

  async getGlobalDailyCost(): Promise<number> {
    const today = new Date().toISOString().split('T')[0];
    const raw = await this.cache.hget(`cost:global:${today}`, 'total');
    return parseFloat(raw ?? '0');
  }

  getModelPricing(): Record<string, { input: number; output: number }> {
    return MODEL_PRICING;
  }
}
