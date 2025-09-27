import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { PaymentService } from './services/payment.service';
import { MongoClient } from 'mongodb';
import Redis from 'ioredis';

const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/payments', limiter);

// Database connections
const mongoClient = new MongoClient(process.env.MONGODB_URI!);
const redis = new Redis(process.env.REDIS_URL!);

const paymentService = new PaymentService(mongoClient, redis);


// Routes
app.post('/api/payments/create-intent', async (req, res) => {
  try {
    const { amount, currency, userId, description } = req.body;
    const intent = await paymentService.createPaymentIntent(amount, currency, userId, description);
    res.json(intent);
  } catch (error: unknown) {
    // Type narrowing
    const message = error instanceof Error ? error.message : String(error);
    res.status(400).json({ error: message });
  }
});

app.post('/api/payments/confirm', async (req, res) => {
  try {
    const { paymentIntentId } = req.body;
    const payment = await paymentService.confirmPayment(paymentIntentId);
    res.json(payment);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    res.status(400).json({ error: message });
  }
});

app.get('/api/payments/user/:userId', async (req, res) => {
  try {
    const payments = await paymentService.getUserPayments(req.params.userId);
    res.json(payments);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    res.status(400).json({ error: message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'payment-service',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Payment service running on port ${PORT}`);
});

export default app;