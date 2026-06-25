import { Router } from 'express';
import fetch from 'node-fetch';
import { getProviderConfig } from '../utils/config';

const router = Router();

router.post('/:providerId', async (req, res) => {
  const { providerId } = req.params;
  const { model } = req.body;
  
  const config = getProviderConfig(providerId);
  if (!config) return res.status(404).json({ error: 'Provider not found' });
  if (!config.apiKey) return res.status(401).json({ error: 'API key not configured' });

  const start = Date.now();
  
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    let endpoint = '';
    let payload: any = { max_tokens: 5 };
    
    if (config.protocol === 'anthropic') {
      headers['x-api-key'] = config.apiKey;
      headers['anthropic-version'] = '2023-06-01';
      endpoint = `${config.baseUrl}/messages`;
      payload = {
        model: model || 'claude-3-5-haiku-20241022',
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 5
      };
    } else {
      headers['Authorization'] = `Bearer ${config.apiKey}`;
      endpoint = `${config.baseUrl}/chat/completions`;
      payload = {
        model: model || 'gpt-4o-mini',
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 5
      };
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      timeout: 15000
    });

    const latency = Date.now() - start;

    if (response.ok) {
      res.json({ ok: true, latency, message: 'Connection successful' });
    } else {
      const err = await response.text();
      res.status(response.status).json({ ok: false, latency, error: err });
    }
  } catch (error: any) {
    res.status(500).json({ ok: false, latency: Date.now() - start, error: error.message });
  }
});

export default router;
