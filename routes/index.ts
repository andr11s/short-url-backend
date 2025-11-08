import { Router } from 'express';
import { urlRoutes } from './urlRoutes';
import { metricRoutes } from './metricRoutes';

const router = Router();

// API routes
router.use('/api', urlRoutes);
router.use('/api/metrics', metricRoutes);

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'url-shortener'
  });
});

export { router as apiRoutes };
