import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { NotificationService } from './services/notification.service';
import { MongoClient } from 'mongodb';
import Redis from 'ioredis';
import { Server as SocketServer } from 'socket.io';
import { createServer } from 'http';

const app = express();
const server = createServer(app);
const io = new SocketServer(server, {
  cors: { origin: '*' }
});

const PORT = process.env.PORT || 3005;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Database connections
const mongoClient = new MongoClient(process.env.MONGODB_URI!);
const redis = new Redis(process.env.REDIS_URL!);

const notificationService = new NotificationService(mongoClient, redis, io);

// Socket.io for real-time notifications
io.on('connection', (socket) => {
  console.log('User connected for notifications:', socket.id);

  socket.on('subscribe', (userId: string) => {
    socket.join(`user:${userId}`);
    console.log(`User ${userId} subscribed to notifications`);
  });

  socket.on('mark_read', async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      socket.emit('notification_updated', { id: notificationId, isRead: true });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      socket.emit('error', { error: errorMessage });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Routes
app.post('/api/notifications', async (req, res) => {
  try {
    const notification = await notificationService.createNotification(req.body);
    res.status(201).json(notification);
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    res.status(400).json({ error: errorMessage });
  }
});

app.get('/api/notifications/user/:userId', async (req, res) => {
  try {
    const notifications = await notificationService.getUserNotifications(
      req.params.userId,
      parseInt(req.query.limit as string) || 50
    );
    res.json(notifications);
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    res.status(400).json({ error: errorMessage });
  }
});

app.put('/api/notifications/:id/read', async (req, res) => {
  try {
    await notificationService.markAsRead(req.params.id);
    res.json({ success: true });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    res.status(400).json({ error: errorMessage });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'notification-service',
    timestamp: new Date().toISOString()
  });
});

// Redis subscriber for cross-service notifications
redis.subscribe('payment_completed', 'user_registered', 'event_created');

redis.on('message', async (channel, message) => {
  try {
    const data = JSON.parse(message);
    
    switch (channel) {
      case 'payment_completed':
        await notificationService.handlePaymentCompleted(data);
        break;
      case 'user_registered':
        await notificationService.handleUserRegistered(data);
        break;
      case 'event_created':
        await notificationService.handleEventCreated(data);
        break;
    }
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error('Error processing Redis message:', errorMessage);
  }
});

server.listen(PORT, () => {
  console.log(`Notification service running on port ${PORT}`);
});

export default app;
