import {
  IsEnum,
  IsOptional,
  IsString,
  IsDate,
  IsArray,
  IsBoolean,
  IsNumber,
} from "class-validator";
import { BaseEntity } from "./common";

export enum EventStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
  CANCELLED = "CANCELLED",
  COMPLETED = "COMPLETED",
}

export class Event implements BaseEntity {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;

  @IsString()
  title!: string;

  @IsString()
  description!: string;

  @IsOptional()
  @IsString()
  shortDescription?: string;

  @IsString()
  slug!: string;

  @IsEnum(EventStatus)
  status: EventStatus = EventStatus.DRAFT;

  @IsOptional()
  @IsString()
  category?: string;

  @IsArray()
  tags: string[] = [];

  @IsArray()
  eventType: string[] = [];

  @IsBoolean()
  isFeatured: boolean = false;

  @IsBoolean()
  isVIP: boolean = false;

  @IsDate()
  startDate!: Date;

  @IsDate()
  endDate!: Date;

  @IsOptional()
  @IsDate()
  registrationStart?: Date;

  @IsOptional()
  @IsDate()
  registrationEnd?: Date;

  @IsString()
  timezone!: string;

  @IsOptional()
  @IsString()
  venueId?: string;

  @IsBoolean()
  isVirtual: boolean = false;

  @IsOptional()
  @IsString()
  virtualLink?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsNumber()
  maxAttendees?: number;

  @IsNumber()
  currentAttendees: number = 0;

  @IsString()
  currency: string = "USD";

  @IsArray()
  images: string[] = [];

  @IsBoolean()
  isPublic: boolean = true;

  @IsBoolean()
  requiresApproval: boolean = false;

  @IsString()
  organizerId!: string;

  @IsNumber()
  averageRating: number = 0;

  @IsNumber()
  totalReviews: number = 0;

  constructor(partial: Partial<Event>) {
    Object.assign(this, partial);
  }
}

export class CreateEventDto {
  @IsString()
  title!: string;

  @IsString()
  description!: string;

  @IsDate()
  startDate!: Date;

  @IsDate()
  endDate!: Date;

  @IsString()
  organizerId!: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsBoolean()
  isVirtual?: boolean;
}

export class UpdateEventDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsDate()
  startDate?: Date;

  @IsOptional()
  @IsDate()
  endDate?: Date;

  @IsOptional()
  @IsEnum(EventStatus)
  status?: EventStatus;
}

export class EventRegistration {
  id!: string;
  eventId!: string;
  userId!: string;
  ticketTypeId!: string;
  quantity: number = 1;
  totalAmount!: number;
  status: RegistrationStatus = RegistrationStatus.PENDING;
  registeredAt: Date = new Date();

  constructor(partial: Partial<EventRegistration>) {
    Object.assign(this, partial);
  }
}

export enum RegistrationStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
  REFUNDED = "REFUNDED",
  WAITLISTED = "WAITLISTED",
}
