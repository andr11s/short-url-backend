import { Router } from 'express';
import { MetricController } from '../controllers/metricController';

const router = Router();
const metricController = new MetricController();

// GET /api/metrics/:shortId - Get metrics for a specific short URL
router.get('/:shortId', metricController.getMetrics.bind(metricController));

// GET /api/metrics - Get all metrics (admin endpoint)
router.get('/', metricController.getAllMetrics.bind(metricController));

// PUT /api/metrics/:shortId/payment - Update payment amount for a click
router.put('/:shortId/payment', metricController.updatePaidAmount.bind(metricController));

export { router as metricRoutes };
