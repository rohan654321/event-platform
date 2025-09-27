import { MongoClient, ObjectId } from 'mongodb';
import Redis from 'ioredis';
import { AnalyticsEvent, EventAnalytics, UserAnalytics } from 'shared';

export class AnalyticsService {
  private db: any;
  private analyticsCollection: any;
  private redis: Redis;

  constructor(mongoClient: MongoClient, redis: Redis) {
    this.db = mongoClient.db('event-platform');
    this.analyticsCollection = this.db.collection('analytics');
    this.redis = redis;
  }

  async trackEvent(entityType: string, entityId: string, eventType: string, metadata: any = {}): Promise<void> {
    const event: AnalyticsEvent = {
      id: new ObjectId().toString(),
      entityType,
      entityId,
      eventType,
      source: metadata.source,
      medium: metadata.medium,
      campaign: metadata.campaign,
      country: metadata.country,
      device: metadata.device,
      value: metadata.value || 0,
      metadata,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Store in database
    await this.analyticsCollection.insertOne(event);

    // Update real-time counters in Redis
    const today = new Date().toISOString().split('T')[0];
    const countersKey = `analytics:${entityType}:${entityId}:${today}`;
    
    await this.redis.hincrby(countersKey, eventType, 1);
    await this.redis.expire(countersKey, 86400 * 7); // Keep for 7 days

    // Publish for real-time dashboards
    await this.redis.publish('analytics_update', JSON.stringify({
      entityType,
      entityId,
      eventType,
      timestamp: new Date()
    }));
  }

  async getEventAnalytics(eventId: string, startDate?: Date, endDate?: Date): Promise<EventAnalytics> {
    const cacheKey = `event_analytics:${eventId}:${startDate?.toISOString()}:${endDate?.toISOString()}`;
    const cached = await this.redis.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    const query: any = { entityType: 'event', entityId: eventId };
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = startDate;
      if (endDate) query.createdAt.$lte = endDate;
    }

    const events = await this.analyticsCollection.find(query).toArray();

    const analytics = this.calculateEventAnalytics(events, eventId, startDate, endDate);

    // Cache for 5 minutes
    await this.redis.setex(cacheKey, 300, JSON.stringify(analytics));

    return analytics;
  }

  private calculateEventAnalytics(events: any[], eventId: string, startDate?: Date, endDate?: Date): EventAnalytics {
    const analytics: EventAnalytics = {
      eventId,
      date: startDate || new Date(),
      totalRegistrations: 0,
      totalRevenue: 0,
      conversionRate: 0,
      pageViews: 0,
      uniqueVisitors: 0,
      averageTimeOnPage: 0,
      topCountries: [],
      topCities: [],
      trafficSources: []
    };

    const visitors = new Set();
    const countries = new Map();
    const cities = new Map();
    const sources = new Map();

    events.forEach(event => {
      switch (event.eventType) {
        case 'page_view':
          analytics.pageViews++;
          visitors.add(event.metadata?.visitorId || event.entityId);
          break;
        case 'registration':
          analytics.totalRegistrations++;
          break;
        case 'payment':
          analytics.totalRevenue += event.value || 0;
          break;
      }

      // Geographic data
      if (event.country) {
        countries.set(event.country, (countries.get(event.country) || 0) + 1);
      }
      if (event.metadata?.city) {
        cities.set(event.metadata.city, (cities.get(event.metadata.city) || 0) + 1);
      }

      // Traffic sources
      if (event.source) {
        sources.set(event.source, (sources.get(event.source) || 0) + 1);
      }
    });

    analytics.uniqueVisitors = visitors.size;
    analytics.conversionRate = analytics.totalRegistrations / Math.max(analytics.pageViews, 1);
    
    analytics.topCountries = Array.from(countries.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([country, count]) => ({ country, count }));

    analytics.topCities = Array.from(cities.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([city, count]) => ({ city, count }));

    analytics.trafficSources = Array.from(sources.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([source, count]) => ({ source, count }));

    return analytics;
  }

  async getUserAnalytics(userId: string): Promise<UserAnalytics> {
    const cacheKey = `user_analytics:${userId}`;
    const cached = await this.redis.get(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }

    const events = await this.analyticsCollection
      .find({ entityType: 'user', entityId: userId })
      .sort({ createdAt: -1 })
      .toArray();

    const analytics = this.calculateUserAnalytics(events, userId);

    await this.redis.setex(cacheKey, 600, JSON.stringify(analytics));

    return analytics;
  }

  private calculateUserAnalytics(events: any[], userId: string): UserAnalytics {
    const analytics: UserAnalytics = {
      userId,
      date: new Date(),
      loginCount: 0,
      eventsAttended: 0,
      eventsOrganized: 0,
      totalSpent: 0,
      averageSessionDuration: 0
    };

    let totalSessionDuration = 0;
    let sessionCount = 0;
    let lastLogin: Date | undefined;

    events.forEach(event => {
      switch (event.eventType) {
        case 'login':
          analytics.loginCount++;
          lastLogin = event.createdAt;
          break;
        case 'session_duration':
          totalSessionDuration += event.value || 0;
          sessionCount++;
          break;
        case 'event_attended':
          analytics.eventsAttended++;
          break;
        case 'event_organized':
          analytics.eventsOrganized++;
          break;
        case 'payment':
          analytics.totalSpent += event.value || 0;
          break;
      }
    });

    analytics.lastActiveAt = lastLogin;
    analytics.averageSessionDuration = sessionCount > 0 ? totalSessionDuration / sessionCount : 0;

    return analytics;
  }

  async getRealTimeCounters(entityType: string, entityId: string): Promise<any> {
    const today = new Date().toISOString().split('T')[0];
    const countersKey = `analytics:${entityType}:${entityId}:${today}`;
    
    const counters = await this.redis.hgetall(countersKey);
    return counters;
  }
}