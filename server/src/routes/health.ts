import { Router } from 'express';
import { getAllHealthStatuses, checkProviderHealth } from '../utils/healthCheck';
import { getProviderConfig } from '../utils/config';

const router = Router();

// Overall health check
router.get('/', async (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'moataz-platform-api'
  });
});

// All providers health
router.get('/providers', async (req, res) => {
  try {
    const statuses = await getAllHealthStatuses();
    const allHealthy = statuses.every(s => s.healthy);
    res.status(allHealthy ? 200 : 207).json({
      overall: allHealthy ? 'healthy' : 'degraded',
      providers: statuses
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Single provider health
router.get('/providers/:providerId', async (req, res) => {
  const config = getProviderConfig(req.params.providerId);
  if (!config) return res.status(404).json({ error: 'Provider not found' });

  try {
    const status = await checkProviderHealth(config);
    res.status(status.healthy ? 200 : 503).json(status);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
