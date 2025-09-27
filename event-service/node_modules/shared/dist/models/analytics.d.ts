import { BaseEntity } from './common';
export declare class AnalyticsEvent implements BaseEntity {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    entityType: string;
    entityId: string;
    eventType: string;
    source?: string;
    medium?: string;
    campaign?: string;
    country?: string;
    device?: string;
    value: number;
    metadata?: any;
    constructor(partial: Partial<AnalyticsEvent>);
}
export declare class EventAnalytics {
    eventId: string;
    date: Date;
    totalRegistrations: number;
    totalRevenue: number;
    conversionRate: number;
    pageViews: number;
    uniqueVisitors: number;
    averageTimeOnPage: number;
    topCountries: any[];
    topCities: any[];
    trafficSources: any[];
    constructor(partial: Partial<EventAnalytics>);
}
export declare class UserAnalytics {
    userId: string;
    date: Date;
    loginCount: number;
    eventsAttended: number;
    eventsOrganized: number;
    totalSpent: number;
    lastActiveAt?: Date;
    averageSessionDuration: number;
    constructor(partial: Partial<UserAnalytics>);
}
