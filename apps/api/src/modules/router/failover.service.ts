import { Injectable, Logger } from '@nestjs/common';
import { AiProviderType, AiChatOptions, AiChatResponse } from '../ai-gateway/types';
import { HealthMonitorService } from './health-monitor.service';
import { RouterService, FailoverChain, TaskType } from './router.service';
import { ErrorTrackerService } from '../errors/error-tracker.service';
import { ErrorCode } from '../../common/types/api-response.types';
import { ProviderRegistry } from '../ai-gateway/providers/provider-registry';

export interface FailoverResult {
  response: AiChatResponse;
  usedProvider: AiProviderType;
  usedModel: string;
  source: 'live' | 'failover';
  attempts: number;
}

@Injectable()
export class FailoverService {
  private readonly logger = new Logger(FailoverService.name);

  constructor(
    private healthMonitor: HealthMonitorService,
    private router: RouterService,
    private errorTracker: ErrorTrackerService,
    private providerRegistry: ProviderRegistry,
  ) {}

  async executeWithFailover(
    userId: string,
    prompt: string,
    options: Omit<AiChatOptions, 'model'>,
    taskTypeHint?: TaskType,
  ): Promise<FailoverResult> {
    const { taskType, chain } = this.router.selectRoute(prompt, taskTypeHint);
    const targets = [chain.primary, ...chain.fallbacks];

    let lastError: Error | null = null;
    let attempts = 0;
    let isFirstAttempt = true;

    for (const target of targets) {
      attempts++;
      const isHealthy = this.healthMonitor.isHealthy(target.provider);

      if (!isHealthy) {
        this.logger.warn(`Skipping unhealthy provider ${target.provider}, trying next`);
        continue;
      }

      try {
        const provider = this.providerRegistry.getProvider(target.provider);
        const response = await provider.chatComplete({
          ...options,
          model: target.model,
        });

        this.logger.log(
          `✓ Request served by ${target.provider}/${target.model} (attempt ${attempts})`,
        );

        return {
          response,
          usedProvider: target.provider,
          usedModel: target.model,
          source: isFirstAttempt ? 'live' : 'failover',
          attempts,
        };
      } catch (err: any) {
        lastError = err;
        isFirstAttempt = false;
        this.logger.warn(`Provider ${target.provider} failed: ${err.message}`);

        await this.errorTracker.track({
          userId,
          provider: target.provider,
          model: target.model,
          errorCode: ErrorCode.PROVIDER_UNAVAILABLE,
          message: err.message,
          retryable: true,
        });
      }
    }

    // All providers exhausted
    await this.errorTracker.track({
      userId,
      errorCode: ErrorCode.FAILOVER_EXHAUSTED,
      message: `All ${attempts} providers failed for task type: ${taskType}`,
      retryable: false,
    });

    throw new Error(`All providers exhausted after ${attempts} attempts: ${lastError?.message}`);
  }
}
