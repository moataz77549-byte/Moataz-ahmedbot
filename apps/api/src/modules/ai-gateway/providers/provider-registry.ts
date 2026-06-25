
import { Injectable, OnModuleInit } from '@nestjs/common';
import { AiProviderInterface, AiProviderType } from '../types';

@Injectable()
export class ProviderRegistry implements OnModuleInit {
  private providers = new Map<AiProviderType, AiProviderInterface>();

  onModuleInit() {
    // Providers will register themselves
  }

  register(type: AiProviderType, provider: AiProviderInterface) {
    this.providers.set(type, provider);
  }

  getProvider(type: AiProviderType): AiProviderInterface {
    const provider = this.providers.get(type);
    if (!provider) {
      throw new Error(`Provider ${type} not found`);
    }
    return provider;
  }

  getAllProviders(): AiProviderInterface[] {
    return Array.from(this.providers.values());
  }
}
