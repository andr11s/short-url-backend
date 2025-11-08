import { Router } from 'express';
import { UrlController } from '../controllers/urlController';
import { MetricController } from '../controllers/metricController';

const router = Router();
const urlController = new UrlController();
const metricController = new MetricController();

// POST /api/shorten - Create short URL
router.post('/shorten', urlController.shortenUrl.bind(urlController));

// GET /api/urls - Get user's URLs (requires auth in future)
router.get('/urls', urlController.getUserUrls.bind(urlController));

// GET /api/info/:url - API endpoint that requires payment (for demonstration)
router.get('/info/:url', urlController.getUrlInfo.bind(urlController));

// Test endpoint to check global error handler
router.get('/test-error', (req, res, next) => {
  throw new Error('Test error to check global error handler');
});

// GET /:shortId - Redirect to original URL with click tracking
router.get('/:shortId',
  urlController.redirectPaymentMiddleware.bind(urlController),
  metricController.trackClick.bind(metricController),
  urlController.redirectToUrl.bind(urlController)
);

export { router as urlRoutes };
