import { IsNumber, IsString, IsOptional } from 'class-validator';
import { BaseEntity } from './common';

export class AnalyticsEvent implements BaseEntity {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;

  @IsString()
    entityType!: string; // event, user, venue, etc.

  @IsString()
    entityId!: string;

  @IsString()
    eventType!: string; // view, click, conversion, etc.

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  medium?: string;

  @IsOptional()
  @IsString()
  campaign?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  device?: string;

  @IsNumber()
  value: number = 0;

  @IsOptional()
  metadata?: any;

  constructor(partial: Partial<AnalyticsEvent>) {
    Object.assign(this, partial);
  }
}

export class EventAnalytics {
  eventId!: string;
  date!: Date;
  
  // Registration Metrics
  totalRegistrations: number = 0;
  totalRevenue: number = 0;
  conversionRate: number = 0;
  
  // Engagement Metrics
  pageViews: number = 0;
  uniqueVisitors: number = 0;
  averageTimeOnPage: number = 0;
  
  // Geographic Data
  topCountries: any[] = [];
  topCities: any[] = [];
  
  // Traffic Sources
  trafficSources: any[] = [];

  constructor(partial: Partial<EventAnalytics>) {
    Object.assign(this, partial);
  }
}

export class UserAnalytics {
  userId!: string;
  date!: Date;
  
  loginCount: number = 0;
  eventsAttended: number = 0;
  eventsOrganized: number = 0;
  totalSpent: number = 0;
  lastActiveAt?: Date;
  averageSessionDuration: number = 0;

  constructor(partial: Partial<UserAnalytics>) {
    Object.assign(this, partial);
  }
}