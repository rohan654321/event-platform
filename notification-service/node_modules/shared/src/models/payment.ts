import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { BaseEntity } from './common';

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
  PARTIALLY_REFUNDED = 'PARTIALLY_REFUNDED'
}

export class Payment implements BaseEntity {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;

  @IsString()
    userId!: string;

  @IsNumber()
    amount!: number;

  @IsString()
  currency: string = 'USD';

  @IsEnum(PaymentStatus)
    status!: PaymentStatus;

  @IsString()
    gateway!: string; // stripe, paypal, etc.

  @IsOptional()
  @IsString()
  gatewayTransactionId?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  refundAmount?: number;

  constructor(partial: Partial<Payment>) {
    Object.assign(this, partial);
  }
}

export class CreatePaymentDto {
  @IsString()
    userId!: string;

  @IsNumber()
    amount!: number;

  @IsString()
  currency: string = 'USD';

  @IsString()
    gateway!: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class PaymentIntentResponse {
  clientSecret!: string;
  paymentIntentId!: string;
  amount!: number;
  currency!: string;

  constructor(partial: Partial<PaymentIntentResponse>) {
    Object.assign(this, partial);
  }
}