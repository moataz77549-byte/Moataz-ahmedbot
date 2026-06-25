import { Router } from 'express';
import { getProvidersConfig } from '../utils/config';

const router = Router();

router.get('/', (req, res) => {
  const configs = getProvidersConfig();
  
  // Return safe config info (no API keys)
  const safeConfigs = Object.values(configs).map(config => ({
    id: config.id,
    name: config.name,
    isConfigured: !!config.apiKey
  }));

  res.json({ providers: safeConfigs });
});

export default router;
