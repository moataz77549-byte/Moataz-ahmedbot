import fetch, { Response } from 'node-fetch';
import { ProviderConfig } from '../utils/config';

export const streamChat = async (
  config: ProviderConfig,
  payload: any,
  res: any
) => {
  if (!config.apiKey) {
    throw new Error(`API Key missing for provider: ${config.name}`);
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (config.protocol === 'anthropic') {
    headers['x-api-key'] = config.apiKey;
    headers['anthropic-version'] = '2023-06-01';
  } else {
    headers['Authorization'] = `Bearer ${config.apiKey}`;
    if (config.id === 'openrouter') {
      headers['HTTP-Referer'] = process.env.APP_URL || 'https://moataz-platform.vercel.app';
      headers['X-Title'] = 'Moataz Platform';
    }
  }

  const endpoint = config.protocol === 'anthropic' 
    ? `${config.baseUrl}/messages` 
    : `${config.baseUrl}/chat/completions`;

  // Force streaming
  const requestPayload = { ...payload, stream: true };
  
  // Anthropic specific payload adjustments
  if (config.protocol === 'anthropic') {
    if (requestPayload.messages) {
      // Basic adaptation for anthropic
      const systemMsg = requestPayload.messages.find((m: any) => m.role === 'system');
      if (systemMsg) {
        requestPayload.system = systemMsg.content;
        requestPayload.messages = requestPayload.messages.filter((m: any) => m.role !== 'system');
      }
    }
    if (!requestPayload.max_tokens) {
      requestPayload.max_tokens = 4096;
    }
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(requestPayload),
    timeout: 60000 // 60s timeout
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Provider error (${response.status}): ${errorText}`);
  }

  // Setup SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  if (response.body) {
    response.body.pipe(res);
  } else {
    res.end();
  }
};
