import { getProvidersConfig, ProviderConfig } from './config';
import { logger } from './logger';

export interface FailoverOptions {
  preferredProviders?: string[];
  excludeProviders?: string[];
}

/**
 * Returns an ordered list of providers to try for failover.
 * Priority: preferred > configured > rest
 */
export const getFailoverChain = (options: FailoverOptions = {}): ProviderConfig[] => {
  const configs = getProvidersConfig();
  const all = Object.values(configs);
  
  const { preferredProviders = [], excludeProviders = [] } = options;
  
  const filtered = all.filter(p => {
    if (excludeProviders.includes(p.id)) return false;
    if (!p.apiKey) return false;
    return true;
  });

  // Sort: preferred first, then rest
  filtered.sort((a, b) => {
    const aIdx = preferredProviders.indexOf(a.id);
    const bIdx = preferredProviders.indexOf(b.id);
    if (aIdx !== -1 && bIdx === -1) return -1;
    if (aIdx === -1 && bIdx !== -1) return 1;
    if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
    return 0;
  });

  return filtered;
};

export const tryWithFailover = async <T>(
  providers: ProviderConfig[],
  fn: (config: ProviderConfig) => Promise<T>
): Promise<{ result: T; usedProvider: string }> => {
  let lastError: Error | null = null;

  for (const config of providers) {
    try {
      logger.info(`Trying provider: ${config.id}`);
      const result = await fn(config);
      return { result, usedProvider: config.id };
    } catch (error: any) {
      lastError = error;
      logger.warn(`Provider ${config.id} failed: ${error.message}, trying next...`);
    }
  }

  throw lastError || new Error('All providers failed');
};
