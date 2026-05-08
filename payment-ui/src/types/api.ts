export type PaymentStatus =
  | "INITIATED"
  | "SUCCESS"
  | "FAILED"
  | "PENDING"
  | "DUPLICATE";

export interface AuthTokenRequest {
  merchantId: string;
  apiKey: string;
}

export interface AuthTokenResponse {
  token: string;
  expiresAt: string;
  tokenType: string;
}

export interface PaymentRequest {
  merchantId: string;
  customerId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
}

export interface PaymentResponse {
  paymentId: string;
  status: PaymentStatus | string;
  retryStrategy: string;
  message: string;
}

export interface TransactionResponse {
  transactionId: string;
  paymentId: string;
  status: PaymentStatus | string;
  createdAt: string;
}

export interface NotificationDocument {
  id?: string;
  paymentId: string;
  channel: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface PaymentMethodValidationResponse {
  method: string;
  valid: boolean;
}
