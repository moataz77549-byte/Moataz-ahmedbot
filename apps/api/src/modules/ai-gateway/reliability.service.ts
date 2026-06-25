
import { Injectable, Logger } from '@nestjs/common';
import { AiChatOptions, AiProviderType } from './types';

@Injectable()
export class ReliabilityService {
  private readonly logger = new Logger(ReliabilityService.name);
  private circuitBreakers = new Map<string, { failures: number, lastFailure: number, isOpen: boolean }>();

  async executeWithRetry(
    fn: () => Promise<any>,
    retries = 3,
    delay = 1000
  ): Promise<any> {
    try {
      return await fn();
    } catch (error) {
      if (retries <= 0) throw error;
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Retrying after error: ${msg}. Retries left: ${retries}`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return this.executeWithRetry(fn, retries - 1, delay * 2);
    }
  }

  checkCircuitBreaker(provider: string): boolean {
    const cb = this.circuitBreakers.get(provider);
    if (!cb) return true;
    
    if (cb.isOpen) {
      const now = Date.now();
      if (now - cb.lastFailure > 60000) { // Reset after 1 minute
        cb.isOpen = false;
        cb.failures = 0;
        return true;
      }
      return false;
    }
    return true;
  }

  recordFailure(provider: string) {
    const cb = this.circuitBreakers.get(provider) || { failures: 0, lastFailure: 0, isOpen: false };
    cb.failures++;
    cb.lastFailure = Date.now();
    if (cb.failures >= 5) {
      cb.isOpen = true;
      this.logger.error(`Circuit breaker opened for provider: ${provider}`);
    }
    this.circuitBreakers.set(provider, cb);
  }
}
