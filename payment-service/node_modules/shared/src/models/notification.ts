import { IsEnum, IsArray, IsString, IsOptional, IsBoolean } from 'class-validator';
import { BaseEntity } from './common';

export enum NotificationType {
  EVENT_REMINDER = 'EVENT_REMINDER',
  REGISTRATION_CONFIRMATION = 'REGISTRATION_CONFIRMATION',
  PAYMENT_CONFIRMATION = 'PAYMENT_CONFIRMATION',
  MESSAGE_RECEIVED = 'MESSAGE_RECEIVED',
  BOOKING_CONFIRMATION = 'BOOKING_CONFIRMATION',
  SYSTEM_UPDATE = 'SYSTEM_UPDATE',
  CONNECTION_REQUEST = 'CONNECTION_REQUEST',
  APPOINTMENT_REQUEST = 'APPOINTMENT_REQUEST',
  APPOINTMENT_CONFIRMED = 'APPOINTMENT_CONFIRMED'
}

export enum NotificationChannel {
  PUSH = 'PUSH',
  EMAIL = 'EMAIL',
  SMS = 'SMS'
}

export class Notification implements BaseEntity {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;

  @IsString()
    userId!: string;

  @IsEnum(NotificationType)
    type!: NotificationType;

  @IsString()
    title!: string;

  @IsString()
    message!: string;

  @IsArray()
  channels: NotificationChannel[] = [NotificationChannel.PUSH];

  @IsBoolean()
  isRead: boolean = false;

  @IsOptional()
  @IsString()
  priority: string = 'NORMAL';

  @IsOptional()
  metadata?: any;

  constructor(partial: Partial<Notification>) {
    Object.assign(this, partial);
  }
}

export class CreateNotificationDto {
  @IsString()
    userId!: string;

  @IsEnum(NotificationType)
    type!: NotificationType;

  @IsString()
    title!: string;

  @IsString()
    message!: string;

  @IsArray()
  @IsOptional()
  channels?: NotificationChannel[];

  @IsOptional()
  metadata?: any;
}