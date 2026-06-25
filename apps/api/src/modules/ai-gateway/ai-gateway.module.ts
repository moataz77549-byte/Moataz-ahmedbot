
import { Module } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';
import { AiGatewayController } from './ai-gateway.controller';
import { ProviderRegistry } from './providers/provider-registry';
import { OpenAiProvider } from './providers/openai.provider';
import { GeminiProvider } from './providers/gemini.provider';
import { OpenRouterProvider } from './providers/openrouter.provider';
import { NvidiaProvider } from './providers/nvidia.provider';
import { AnthropicProvider } from './providers/anthropic.provider';
import { GroqProvider } from './providers/groq.provider';
import { DeepSeekProvider } from './providers/deepseek.provider';
import { ModelRegistryService } from './model-registry.service';
import { ModelDiscoveryService } from './model-discovery.service';
import { TrackingService } from './tracking.service';
import { QuotaService } from './quota.service';
import { ReliabilityService } from './reliability.service';
import { VaultModule } from '../vault/vault.module';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [VaultModule, CommonModule],
  controllers: [AiGatewayController],
  providers: [
    AiGatewayService,
    ProviderRegistry,
    OpenAiProvider,
    GeminiProvider,
    OpenRouterProvider,
    NvidiaProvider,
    AnthropicProvider,
    GroqProvider,
    DeepSeekProvider,
    ModelRegistryService,
    ModelDiscoveryService,
    TrackingService,
    QuotaService,
    ReliabilityService,
  ],
  exports: [AiGatewayService, ModelRegistryService, ModelDiscoveryService, ProviderRegistry],
})
export class AiGatewayModule {}

