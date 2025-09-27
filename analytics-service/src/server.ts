import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { AnalyticsService } from './services/analytics.service';
import { MongoClient } from 'mongodb';
import Redis from 'ioredis';

const app = express();
const PORT = process.env.PORT || 3007;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Database connections
const mongoClient = new MongoClient(process.env.MONGODB_URI!);
const redis = new Redis(process.env.REDIS_URL!);

const analyticsService = new AnalyticsService(mongoClient, redis);

// Routes
app.post('/api/analytics/track', async (req, res) => {
  try {
    const { entityType, entityId, eventType, metadata } = req.body;
    await analyticsService.trackEvent(entityType, entityId, eventType, metadata);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/analytics/event/:eventId', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const analytics = await analyticsService.getEventAnalytics(
      req.params.eventId,
      startDate ? new Date(startDate as string) : undefined,
      endDate ? new Date(endDate as string) : undefined
    );
    res.json(analytics);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/analytics/user/:userId', async (req, res) => {
  try {
    const analytics = await analyticsService.getUserAnalytics(req.params.userId);
    res.json(analytics);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'analytics-service',
    timestamp: new Date().toISOString()
  });
});

// Redis subscriber for analytics events
redis.subscribe('page_view', 'user_action', 'conversion');

redis.on('message', async (channel, message) => {
  try {
    const data = JSON.parse(message);
    await analyticsService.trackEvent(
      data.entityType,
      data.entityId,
      channel,
      data.metadata
    );
  } catch (error) {
    console.error('Error processing analytics event:', error);
  }
});

app.listen(PORT, () => {
  console.log(`Analytics service running on port ${PORT}`);
});

export default app;