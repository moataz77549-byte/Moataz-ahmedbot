import { Router } from 'express';
import fetch from 'node-fetch';
import { getProviderConfig } from '../utils/config';

const router = Router();

router.get('/:providerId', async (req, res) => {
  const { providerId } = req.params;
  const config = getProviderConfig(providerId);
  
  if (!config) {
    return res.status(404).json({ error: 'Provider not found' });
  }

  if (!config.apiKey) {
    return res.status(401).json({ error: 'Provider API key not configured' });
  }

  // Anthropic doesn't have a standard models endpoint
  if (config.protocol === 'anthropic') {
    return res.json({
      data: [
        { id: 'claude-3-5-sonnet-20241022' },
        { id: 'claude-3-5-haiku-20241022' },
        { id: 'claude-3-opus-20240229' }
      ]
    });
  }

  try {
    const response = await fetch(`${config.baseUrl}/models`, {
      headers: {
        'Authorization': `Bearer ${config.apiKey}`
      },
      timeout: 10000
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.statusText}`);
    }

    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
