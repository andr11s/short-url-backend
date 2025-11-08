import express from 'express';
import cors from 'cors';
import { apiRoutes } from './routes';
import { initDB } from './db/connection';
import { paymentMiddleware, RoutesConfig } from 'x402-express';
import { config, validateConfig } from './config';

// Validar configuración al inicio
validateConfig();

const app = express();
const port = config.server.port;

// Middleware
// app.use(cors());
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', "x-payment"],
  credentials: false
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path} - ${req.ip}`);
  next();
});

// X402 Payment Middleware for routes that require payment
const { privateSellerKey, privateNetwork, privateFacilitatorKey } = config.x402;

// Apply payment middleware globally for API routes that require payment
app.use(paymentMiddleware(`0x${privateSellerKey}`, {
  "POST /api/shorten": {
    price: "0.001", // 0.001 USDC
    network: privateNetwork as any,
  },
  "GET /api/info/details": {
    price: "0.0001", // 0.0001 USDC (muy bajo para consultar info)
    network: privateNetwork as any,
  },
}, {
  url: privateFacilitatorKey as `${string}://${string}`,
}));

// API Routes
app.use('/', apiRoutes);

// Global error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Global error:', err);
  if (!res.headersSent) {
    res.status(500).json({
      error: 'Internal server error',
      message: 'Something went wrong'
    });
  }
  next(err); // Pass error to next handler if needed
});

// 404 handler
app.use((req, res) => {

  console.log('404 handler', req.path);
  res.status(404).json({
    error: 'Not found',
    message: 'The requested resource was not found'
  });
});

// Initialize database and start server
const startServer = async () => {
  try {
    // Initialize database
    await initDB();

    // Start server
    app.listen(port, () => {
      console.log(`🚀 URL Shortener API is running on port ${port}`);
      console.log(`📊 Health check: http://localhost:${port}/health`);
      console.log(`🔗 API base: http://localhost:${port}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

 

startServer();