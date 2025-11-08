import { Router } from 'express';
import { urlRoutes } from './urlRoutes';
import { metricRoutes } from './metricRoutes';

const router = Router();

// API routes
router.use('/api', urlRoutes);
router.use('/api/metrics', metricRoutes);

// Info endpoint - no payment required
router.get('/api/info/details', (req, res) => {
  // Get cost from x402 middleware configuration (0.001 USDC = 1000 units with 6 decimals)
  const costAmount = 0.001; // This should match the middleware configuration

  res.status(200).json({
    success: true,
    data: {
      cost: {
        amount: costAmount,
        currency: 'USDC',
        description: 'Cost to generate a short URL link'
      },
      network: {
        name: process.env.PRIVATE_NETWORK || 'base-sepolia',
        description: 'Base Sepolia testnet'
      },
      features: [
        'URL shortening',
        'Click tracking',
        'Revenue analytics',
        'Pay-per-use redirects'
      ]
    }
  });
});

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'url-shortener'
  });
});

export { router as apiRoutes };
