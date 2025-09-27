// api-gateway/src/app.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createProxyMiddleware } from 'http-proxy-middleware';
import circuitBreaker from 'opossum';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000
});
app.use(limiter);

// Service endpoints
const services = {
  auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
  users: process.env.USER_SERVICE_URL || 'http://localhost:3002',
  events: process.env.EVENT_SERVICE_URL || 'http://localhost:3003',
  payments: process.env.PAYMENT_SERVICE_URL || 'http://localhost:3004',
  notifications: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3005',
  chat: process.env.CHAT_SERVICE_URL || 'http://localhost:3006',
  analytics: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:3007'
};

// Circuit breaker configuration
const circuitBreakerOptions = {
  timeout: 10000,
  errorThresholdPercentage: 50,
  resetTimeout: 30000
};

// Proxy middleware with circuit breakers
Object.entries(services).forEach(([route, target]) => {
  const breaker = new circuitBreaker(async (req: any, res: any) => {
    return createProxyMiddleware({
      target,
      changeOrigin: true,
      pathRewrite: {
        [`^/api/${route}`]: ''
      }
    })(req, res);
  }, circuitBreakerOptions);

  app.use(`/api/${route}`, async (req, res) => {
    try {
      await breaker.fire(req, res);
    } catch (error) {
      res.status(503).json({ error: 'Service temporarily unavailable' });
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});
export default app;