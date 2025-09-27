import { BaseEntity } from './common';
export declare enum NotificationType {
    EVENT_REMINDER = "EVENT_REMINDER",
    REGISTRATION_CONFIRMATION = "REGISTRATION_CONFIRMATION",
    PAYMENT_CONFIRMATION = "PAYMENT_CONFIRMATION",
    MESSAGE_RECEIVED = "MESSAGE_RECEIVED",
    BOOKING_CONFIRMATION = "BOOKING_CONFIRMATION",
    SYSTEM_UPDATE = "SYSTEM_UPDATE",
    CONNECTION_REQUEST = "CONNECTION_REQUEST",
    APPOINTMENT_REQUEST = "APPOINTMENT_REQUEST",
    APPOINTMENT_CONFIRMED = "APPOINTMENT_CONFIRMED"
}
export declare enum NotificationChannel {
    PUSH = "PUSH",
    EMAIL = "EMAIL",
    SMS = "SMS"
}
export declare class Notification implements BaseEntity {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    channels: NotificationChannel[];
    isRead: boolean;
    priority: string;
    metadata?: any;
    constructor(partial: Partial<Notification>);
}
export declare class CreateNotificationDto {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    channels?: NotificationChannel[];
    metadata?: any;
}
