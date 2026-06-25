import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CacheService } from '../../common/redis/cache.service';
import axios from 'axios';

export interface DiscoveredModel {
  id: string;
  provider: string;
  name: string;
  contextWindow: number;
  capabilities: string[];
  isAvailable: boolean;
  discoveredAt: string;
}

@Injectable()
export class ModelDiscoveryService implements OnModuleInit {
  private readonly logger = new Logger(ModelDiscoveryService.name);
  private discoveredModels: DiscoveredModel[] = [];

  constructor(private cache: CacheService) {}

  onModuleInit() {
    // Run initial discovery after 5s startup delay
    setTimeout(() => this.discoverAll(), 5000);
    // Refresh every 6 hours
    setInterval(() => this.discoverAll(), 6 * 60 * 60 * 1000);
  }

  async discoverAll(): Promise<void> {
    this.logger.log('Running model discovery...');
    const results = await Promise.allSettled([
      this.discoverOpenAI(),
      this.discoverAnthropic(),
      this.discoverGemini(),
      this.discoverGroq(),
    ]);

    const discovered = results
      .filter((r): r is PromiseFulfilledResult<DiscoveredModel[]> => r.status === 'fulfilled')
      .flatMap((r) => r.value);

    this.discoveredModels = discovered;
    await this.cache.set('models:discovered', discovered, { ttl: 6 * 3600 });
    this.logger.log(`Model discovery complete: ${discovered.length} models found`);
  }

  private async discoverOpenAI(): Promise<DiscoveredModel[]> {
    if (!process.env.OPENAI_API_KEY) return [];
    try {
      const res = await axios.get('https://api.openai.com/v1/models', {
        headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
        timeout: 10000,
      });
      return (res.data.data as any[])
        .filter((m) => m.id.includes('gpt') || m.id.includes('o1') || m.id.includes('o3'))
        .map((m) => this.mapModel(m.id, 'openai', ['text', 'chat']));
    } catch {
      return [];
    }
  }

  private async discoverAnthropic(): Promise<DiscoveredModel[]> {
    // Anthropic has a fixed model list (no dynamic discovery endpoint)
    return [
      this.mapModel('claude-3-5-sonnet-20241022', 'anthropic', ['text', 'chat', 'code', 'vision'], 200000),
      this.mapModel('claude-3-5-haiku-20241022', 'anthropic', ['text', 'chat', 'fast'], 200000),
      this.mapModel('claude-3-opus-20240229', 'anthropic', ['text', 'chat', 'reasoning'], 200000),
    ];
  }

  private async discoverGemini(): Promise<DiscoveredModel[]> {
    return [
      this.mapModel('gemini-2.5-pro', 'gemini', ['text', 'chat', 'code', 'vision', 'long'], 1000000),
      this.mapModel('gemini-2.0-flash', 'gemini', ['text', 'chat', 'fast'], 1000000),
      this.mapModel('gemini-1.5-pro', 'gemini', ['text', 'chat', 'vision'], 2000000),
    ];
  }

  private async discoverGroq(): Promise<DiscoveredModel[]> {
    if (!process.env.GROQ_API_KEY) return [];
    try {
      const res = await axios.get('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
        timeout: 10000,
      });
      return (res.data.data as any[]).map((m) =>
        this.mapModel(m.id, 'groq', ['text', 'chat', 'fast'], m.context_window),
      );
    } catch {
      return [];
    }
  }

  private mapModel(
    id: string,
    provider: string,
    capabilities: string[],
    contextWindow = 128000,
  ): DiscoveredModel {
    return {
      id,
      provider,
      name: id,
      contextWindow,
      capabilities,
      isAvailable: true,
      discoveredAt: new Date().toISOString(),
    };
  }

  async getModels(): Promise<DiscoveredModel[]> {
    if (this.discoveredModels.length > 0) return this.discoveredModels;
    const cached = await this.cache.get<DiscoveredModel[]>('models:discovered');
    return cached ?? [];
  }

  async getModelsByProvider(provider: string): Promise<DiscoveredModel[]> {
    const all = await this.getModels();
    return all.filter((m) => m.provider === provider);
  }

  async getModelsByCapability(capability: string): Promise<DiscoveredModel[]> {
    const all = await this.getModels();
    return all.filter((m) => m.capabilities.includes(capability));
  }
}
