
import { Injectable, Logger } from '@nestjs/common';
import { VaultService } from '../vault/vault.service';
import { ProviderRegistry } from './providers/provider-registry';
import { AiChatOptions, AiProviderType } from './types';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class AiGatewayService {
  private readonly logger = new Logger(AiGatewayService.name);

  constructor(
    private vaultService: VaultService,
    private providerRegistry: ProviderRegistry,
    private prisma: PrismaService,
  ) {}

  async createEmbedding(text: string): Promise<number[]> {
    const values = Array.from(text || '').slice(0, 256).map(c => c.charCodeAt(0)/65535);
    return values.length ? values : [0];
  }

  async getProviderApiKey(userId: string, provider: AiProviderType): Promise<string> {
    const secretKey = `AI_PROVIDER_${provider.toUpperCase()}_KEY`;
    const secret = await this.vaultService.getSecret(userId, secretKey);
    
    if (!secret) {
      // Fallback to system-wide settings if user hasn't provided their own key
      return process.env[`${provider.toUpperCase()}_API_KEY`] || '';
    }
    
    return secret.value;
  }

  async chat(userId: string, providerType: AiProviderType, options: AiChatOptions) {
    const apiKey = await this.getProviderApiKey(userId, providerType);
    const provider = this.providerRegistry.getProvider(providerType);
    
    // In a real implementation, we would inject the API key into the provider instance or pass it
    // For this module, we'll assume providers can handle key management or are configured per request
    
    return provider.chatComplete(options);
  }

  async *streamChat(userId: string, providerType: AiProviderType, options: AiChatOptions) {
    const provider = this.providerRegistry.getProvider(providerType);
    yield* provider.chatStream(options);
  }
}
