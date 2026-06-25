import { Router, Request, Response } from 'express';
import fetch from 'node-fetch';
import { getProviderConfig, getProvidersConfig, ProviderConfig } from '../utils/config';
import { logger } from '../utils/logger';
import { withRetry } from '../utils/retry';

const router = Router();

// Build provider-specific headers
const buildHeaders = (config: ProviderConfig): Record<string, string> => {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (config.protocol === 'anthropic') {
    headers['x-api-key'] = config.apiKey!;
    headers['anthropic-version'] = '2023-06-01';
  } else {
    headers['Authorization'] = `Bearer ${config.apiKey}`;
    if (config.id === 'openrouter') {
      headers['HTTP-Referer'] = process.env.APP_URL || 'https://moataz-platform.vercel.app';
      headers['X-Title'] = 'Moataz AI Platform';
    }
  }
  return headers;
};

// Build provider-specific endpoint
const buildEndpoint = (config: ProviderConfig): string => {
  return config.protocol === 'anthropic'
    ? `${config.baseUrl}/messages`
    : `${config.baseUrl}/chat/completions`;
};

// Adapt payload for Anthropic protocol
const adaptPayload = (config: ProviderConfig, payload: any): any => {
  const adapted = { ...payload, stream: true };
  if (config.protocol === 'anthropic') {
    const systemMsg = adapted.messages?.find((m: any) => m.role === 'system');
    if (systemMsg) {
      adapted.system = systemMsg.content;
      adapted.messages = adapted.messages.filter((m: any) => m.role !== 'system');
    }
    if (!adapted.max_tokens) adapted.max_tokens = 4096;
  }
  return adapted;
};

// Stream from a single provider
const streamFromProvider = async (config: ProviderConfig, payload: any, res: Response): Promise<void> => {
  const headers = buildHeaders(config);
  const endpoint = buildEndpoint(config);
  const adaptedPayload = adaptPayload(config, payload);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(adaptedPayload),
    timeout: 60000
  });

  if (!response.ok) {
    const errText = await response.text();
    const err: any = new Error(`HTTP ${response.status}: ${errText.slice(0, 300)}`);
    err.status = response.status;
    throw err;
  }

  if (!response.body) throw new Error('Empty response body');

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Provider-Used', config.id);

  response.body.pipe(res);
};

// Main chat endpoint with failover
router.post('/', async (req: Request, res: Response) => {
  const { providerId, model, messages, failover = false, ...options } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array is required' });
  }

  const payload = { model, messages, ...options };

  // Single provider mode
  if (providerId && !failover) {
    const config = getProviderConfig(providerId);
    if (!config) {
      return res.status(404).json({ error: `Provider '${providerId}' not found` });
    }
    if (!config.apiKey) {
      return res.status(401).json({ error: `API key not configured for ${config.name}` });
    }

    try {
      await withRetry(
        () => streamFromProvider(config, payload, res),
        { maxAttempts: 2 },
        `chat/${providerId}`
      );
    } catch (error: any) {
      logger.error(`Chat error (${providerId}):`, error.message);
      if (!res.headersSent) {
        res.status(502).json({ error: error.message });
      } else {
        res.end();
      }
    }
    return;
  }

  // Failover mode: try all configured providers in order
  const allConfigs = Object.values(getProvidersConfig()).filter(c => !!c.apiKey);
  
  // If specific provider requested, put it first
  if (providerId) {
    const idx = allConfigs.findIndex(c => c.id === providerId);
    if (idx > 0) {
      const [preferred] = allConfigs.splice(idx, 1);
      allConfigs.unshift(preferred);
    }
  }

  if (allConfigs.length === 0) {
    return res.status(503).json({ error: 'No providers configured. Add API keys to environment variables.' });
  }

  let lastError: Error | null = null;
  for (const config of allConfigs) {
    try {
      await streamFromProvider(config, payload, res);
      return; // success
    } catch (error: any) {
      lastError = error;
      logger.warn(`Failover: ${config.id} failed (${error.message}), trying next...`);
    }
  }

  if (!res.headersSent) {
    res.status(502).json({ error: `All providers failed. Last error: ${lastError?.message}` });
  } else {
    res.end();
  }
});

export default router;
