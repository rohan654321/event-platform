import { BaseEntity } from './common';
export declare enum EventStatus {
    DRAFT = "DRAFT",
    PUBLISHED = "PUBLISHED",
    CANCELLED = "CANCELLED",
    COMPLETED = "COMPLETED"
}
export declare class Event implements BaseEntity {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    title: string;
    description: string;
    shortDescription?: string;
    slug: string;
    status: EventStatus;
    category?: string;
    tags: string[];
    eventType: string[];
    isFeatured: boolean;
    isVIP: boolean;
    startDate: Date;
    endDate: Date;
    registrationStart: Date;
    registrationEnd: Date;
    timezone: string;
    venueId?: string;
    isVirtual: boolean;
    virtualLink?: string;
    address?: string;
    city?: string;
    country?: string;
    maxAttendees?: number;
    currentAttendees: number;
    currency: string;
    images: string[];
    isPublic: boolean;
    requiresApproval: boolean;
    organizerId: string;
    averageRating: number;
    totalReviews: number;
    constructor(partial: Partial<Event>);
}
export declare class CreateEventDto {
    title: string;
    description: string;
    startDate: Date;
    endDate: Date;
    organizerId: string;
    category?: string;
    isVirtual?: boolean;
}
export declare class UpdateEventDto {
    title?: string;
    description?: string;
    startDate?: Date;
    endDate?: Date;
    status?: EventStatus;
}
export declare class EventRegistration {
    id: string;
    eventId: string;
    userId: string;
    ticketTypeId: string;
    quantity: number;
    totalAmount: number;
    status: RegistrationStatus;
    registeredAt: Date;
    constructor(partial: Partial<EventRegistration>);
}
export declare enum RegistrationStatus {
    PENDING = "PENDING",
    CONFIRMED = "CONFIRMED",
    CANCELLED = "CANCELLED",
    REFUNDED = "REFUNDED",
    WAITLISTED = "WAITLISTED"
}
