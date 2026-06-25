import fetch from 'node-fetch';
import { getProvidersConfig, ProviderConfig } from './config';
import { logger } from './logger';

export interface HealthStatus {
  providerId: string;
  name: string;
  healthy: boolean;
  latency?: number;
  lastChecked: string;
  error?: string;
}

const healthCache = new Map<string, HealthStatus>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export const checkProviderHealth = async (config: ProviderConfig): Promise<HealthStatus> => {
  const cached = healthCache.get(config.id);
  if (cached) {
    const age = Date.now() - new Date(cached.lastChecked).getTime();
    if (age < CACHE_TTL_MS) return cached;
  }

  const start = Date.now();
  const status: HealthStatus = {
    providerId: config.id,
    name: config.name,
    healthy: false,
    lastChecked: new Date().toISOString()
  };

  if (!config.apiKey) {
    status.error = 'API key not configured';
    healthCache.set(config.id, status);
    return status;
  }

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    let endpoint = '';
    let payload: any = {};

    if (config.protocol === 'anthropic') {
      headers['x-api-key'] = config.apiKey;
      headers['anthropic-version'] = '2023-06-01';
      endpoint = `${config.baseUrl}/messages`;
      payload = {
        model: 'claude-3-5-haiku-20241022',
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 5
      };
    } else {
      headers['Authorization'] = `Bearer ${config.apiKey}`;
      endpoint = `${config.baseUrl}/models`;
    }

    const response = await fetch(endpoint, {
      method: config.protocol === 'anthropic' ? 'POST' : 'GET',
      headers,
      body: config.protocol === 'anthropic' ? JSON.stringify(payload) : undefined,
      timeout: 8000
    });

    status.latency = Date.now() - start;
    status.healthy = response.ok || response.status === 200;
    if (!response.ok) {
      status.error = `HTTP ${response.status}`;
    }
  } catch (error: any) {
    status.latency = Date.now() - start;
    status.error = error.message;
    logger.warn(`Health check failed for ${config.id}:`, error.message);
  }

  healthCache.set(config.id, status);
  return status;
};

export const getAllHealthStatuses = async (): Promise<HealthStatus[]> => {
  const configs = getProvidersConfig();
  const checks = Object.values(configs).map(config => checkProviderHealth(config));
  return Promise.all(checks);
};
