export type CardType = "visa" | "mastercard" | "amex" | "unknown";

export type Currency = "INR" | "USD" | "EUR" | "GBP";

export type PaymentStatus =
  | "idle"
  | "processing"
  | "success"
  | "failed"
  | "timeout";

export interface PaymentPayload {
  transactionId: string;
  cardNumber: string;
  cardholderName: string;
  expiry: string;
  cvv: string;
  amount: number;
  currency: Currency;
  attempt: number;
}

export interface GatewayResponse {
  status: "success" | "failed" | "timeout";
  transactionId: string;
  reason?: string;
}

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: "success" | "failed" | "timeout";
  reason?: string;
  timestamp: string;
  attempt: number;
  cardholderName: string;
  last4: string;
  cardType: CardType;
}

export interface FormValues {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export interface FormErrors {
  cardholderName?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  amount?: string;
}

export interface PaymentState {
  status: PaymentStatus;
  currentTransactionId: string | null;
  currentAttempt: number;
  maxAttempts: number;
  lastError: string | null;
  lastFailReason: string | null;
  transactions: Transaction[];
  selectedTransactionId: string | null;
}
