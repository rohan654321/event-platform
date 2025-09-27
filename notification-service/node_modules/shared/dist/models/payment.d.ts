import { BaseEntity } from './common';
export declare enum PaymentStatus {
    PENDING = "PENDING",
    COMPLETED = "COMPLETED",
    FAILED = "FAILED",
    CANCELLED = "CANCELLED",
    REFUNDED = "REFUNDED",
    PARTIALLY_REFUNDED = "PARTIALLY_REFUNDED"
}
export declare class Payment implements BaseEntity {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    userId: string;
    amount: number;
    currency: string;
    status: PaymentStatus;
    gateway: string;
    gatewayTransactionId?: string;
    description?: string;
    refundAmount?: number;
    constructor(partial: Partial<Payment>);
}
export declare class CreatePaymentDto {
    userId: string;
    amount: number;
    currency: string;
    gateway: string;
    description?: string;
}
export declare class PaymentIntentResponse {
    clientSecret: string;
    paymentIntentId: string;
    amount: number;
    currency: string;
    constructor(partial: Partial<PaymentIntentResponse>);
}
