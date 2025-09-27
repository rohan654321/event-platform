import { MongoClient, ObjectId } from 'mongodb';
import Redis from 'ioredis';
import Stripe from 'stripe';
import { Payment, PaymentStatus, PaymentIntentResponse } from 'shared';

export class PaymentService {
  private stripe: Stripe;
  private db: any;
  private paymentsCollection: any;
  private redis: Redis;

  constructor(mongoClient: MongoClient, redis: Redis) {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2023-10-16' as any,
    });
    this.db = mongoClient.db('event-platform');
    this.paymentsCollection = this.db.collection('payments');
    this.redis = redis;
  }

  async createPaymentIntent(
    amount: number,
    currency: string,
    userId: string,
    description?: string
  ): Promise<PaymentIntentResponse> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency: currency.toLowerCase(),
        metadata: { userId, description: description || 'Event registration' },
      });

      // Cache the payment intent
      await this.redis.setex(
        `payment_intent:${paymentIntent.id}`,
        3600,
        JSON.stringify({ userId, amount, currency, description })
      );

      if (!paymentIntent.client_secret) {
        throw new Error('Stripe did not return a client secret');
      }

      return new PaymentIntentResponse({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount,
        currency,
      });
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new Error(`Failed to create payment intent: ${error.message}`);
      }
      throw new Error('Failed to create payment intent: Unknown error');
    }
  }

  async confirmPayment(paymentIntentId: string): Promise<Payment> {
    try {
      const cached = await this.redis.get(`payment_intent:${paymentIntentId}`);
      if (!cached) throw new Error('Payment intent not found or expired');

      const intentData = JSON.parse(cached);
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);

      if (paymentIntent.status !== 'succeeded') {
        throw new Error(`Payment not completed: ${paymentIntent.status}`);
      }

      const payment: Payment = {
        id: new ObjectId().toString(),
        userId: intentData.userId,
        amount: intentData.amount,
        currency: intentData.currency,
        status: PaymentStatus.COMPLETED,
        gateway: 'stripe',
        gatewayTransactionId: paymentIntentId,
        description: intentData.description,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await this.paymentsCollection.insertOne(payment);
      await this.redis.publish(
        'payment_completed',
        JSON.stringify({ paymentId: payment.id, userId: payment.userId, amount: payment.amount, currency: payment.currency })
      );
      await this.redis.del(`payment_intent:${paymentIntentId}`);

      return payment;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new Error(`Failed to confirm payment: ${error.message}`);
      }
      throw new Error('Failed to confirm payment: Unknown error');
    }
  }

  async getUserPayments(userId: string): Promise<Payment[]> {
    try {
      const cacheKey = `user_payments:${userId}`;
      const cached = await this.redis.get(cacheKey);
      if (cached) return JSON.parse(cached);

      const payments = await this.paymentsCollection.find({ userId }).sort({ createdAt: -1 }).toArray();
      await this.redis.setex(cacheKey, 300, JSON.stringify(payments));
      return payments;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new Error(`Failed to get user payments: ${error.message}`);
      }
      throw new Error('Failed to get user payments: Unknown error');
    }
  }

  async refundPayment(paymentId: string, amount?: number): Promise<Payment> {
    try {
      const payment = await this.paymentsCollection.findOne({ _id: new ObjectId(paymentId) }) as Payment | null;
      if (!payment) throw new Error('Payment not found');

      await this.stripe.refunds.create({
        payment_intent: payment.gatewayTransactionId,
        amount: amount ? Math.round(amount * 100) : undefined,
      });

      const refundAmount = amount || payment.amount;
      const updatedPayment = await this.paymentsCollection.findOneAndUpdate(
        { _id: new ObjectId(paymentId) },
        {
          $set: {
            status:
              amount && amount < payment.amount ? PaymentStatus.PARTIALLY_REFUNDED : PaymentStatus.REFUNDED,
            refundAmount,
            updatedAt: new Date(),
          },
        },
        { returnDocument: 'after' }
      );

      if (!updatedPayment.value) throw new Error('Failed to update payment after refund');
      return updatedPayment.value;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new Error(`Failed to process refund: ${error.message}`);
      }
      throw new Error('Failed to process refund: Unknown error');
    }
  }
}
