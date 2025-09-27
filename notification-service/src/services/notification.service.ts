import { MongoClient, ObjectId } from 'mongodb';
import Redis from 'ioredis';
import { Server as SocketServer } from 'socket.io';
import nodemailer from 'nodemailer';
import {
  Notification,
  CreateNotificationDto,
  NotificationType,
  NotificationChannel
} from 'shared';

export class NotificationService {
  private db: any;
  private notificationsCollection: any;
  private redis: Redis;
  private io: SocketServer;
  private emailTransporter: any;

  constructor(mongoClient: MongoClient, redis: Redis, io: SocketServer) {
    this.db = mongoClient.db('event-platform');
    this.notificationsCollection = this.db.collection('notifications');
    this.redis = redis;
    this.io = io;

    // Email transporter setup
    this.emailTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async createNotification(createDto: CreateNotificationDto): Promise<Notification> {
    // Ensure channels are enum values
    const channels: NotificationChannel[] = createDto.channels ?? [NotificationChannel.PUSH];

    const notification: Notification = {
      id: new ObjectId().toString(),
      userId: createDto.userId,
      type: createDto.type,
      title: createDto.title,
      message: createDto.message,
      channels,
      isRead: false,
      metadata: createDto.metadata,
      createdAt: new Date(),
      updatedAt: new Date(),
      priority: 'NORMAL'
    };

    await this.notificationsCollection.insertOne(notification);

    // Send real-time notification via Socket.io
    this.io.to(`user:${createDto.userId}`).emit('new_notification', notification);

    // Send via other channels
    await this.sendViaChannels(notification);

    return notification;
  }

  private async sendViaChannels(notification: Notification): Promise<void> {
    for (const channel of notification.channels) {
      switch (channel) {
        case NotificationChannel.EMAIL:
          await this.sendEmail(notification);
          break;
        case NotificationChannel.SMS:
          await this.sendSMS(notification);
          break;
        case NotificationChannel.PUSH:
          // Handled via Socket.io
          break;
      }
    }
  }

  private async sendEmail(notification: Notification): Promise<void> {
    try {
      await this.emailTransporter.sendMail({
        from: process.env.SMTP_FROM,
        to: await this.getUserEmail(notification.userId),
        subject: notification.title,
        html: this.generateEmailTemplate(notification),
      });
    } catch (err: unknown) {
      console.error('Failed to send email:', err instanceof Error ? err.message : err);
    }
  }

  private async sendSMS(notification: Notification): Promise<void> {
    console.log('SMS notification:', notification);
    // Implement SMS sending logic (Twilio, etc.)
  }

  private async getUserEmail(userId: string): Promise<string> {
    const userData = await this.redis.get(`user:${userId}`);
    if (userData) {
      const user = JSON.parse(userData);
      return user.email;
    }
    throw new Error('User email not found');
  }

  private generateEmailTemplate(notification: Notification): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">${notification.title}</h2>
        <p style="color: #666; font-size: 16px;">${notification.message}</p>
        <div style="margin-top: 20px; padding: 15px; background-color: #f5f5f5; border-radius: 5px;">
          <p style="margin: 0; color: #999; font-size: 12px;">
            This is an automated message from Event Platform.
          </p>
        </div>
      </div>
    `;
  }

  async getUserNotifications(userId: string, limit: number = 50): Promise<Notification[]> {
    const cacheKey = `user_notifications:${userId}:${limit}`;
    const cached = await this.redis.get(cacheKey);

    if (cached) return JSON.parse(cached);

    const notifications = await this.notificationsCollection
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    await this.redis.setex(cacheKey, 300, JSON.stringify(notifications));

    return notifications;
  }

  async markAsRead(notificationId: string): Promise<void> {
    await this.notificationsCollection.updateOne(
      { _id: new ObjectId(notificationId) },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
          updatedAt: new Date()
        }
      }
    );

    const notification = await this.notificationsCollection.findOne({ _id: new ObjectId(notificationId) });
    if (notification) {
      await this.redis.del(`user_notifications:${notification.userId}:*`);
    }
  }

  // Event handlers
  async handlePaymentCompleted(data: { userId: string; amount: number; currency: string }): Promise<void> {
    await this.createNotification({
      userId: data.userId,
      type: NotificationType.PAYMENT_CONFIRMATION,
      title: 'Payment Completed',
      message: `Your payment of ${data.amount} ${data.currency} has been processed successfully.`,
      channels: [NotificationChannel.PUSH, NotificationChannel.EMAIL],
      metadata: data
    });
  }

  async handleUserRegistered(data: { userId: string }): Promise<void> {
    await this.createNotification({
      userId: data.userId,
      type: NotificationType.SYSTEM_UPDATE,
      title: 'Welcome to Event Platform!',
      message: 'Your account has been created successfully. Start exploring events now!',
      channels: [NotificationChannel.PUSH, NotificationChannel.EMAIL],
      metadata: data
    });
  }

  async handleEventCreated(data: any): Promise<void> {
    console.log('Event created notification:', data);
    // Notify followers or relevant users about the new event
  }
}
