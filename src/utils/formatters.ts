import { CardType, Currency } from "@/types";

export function formatCardNumber(value: string, cardType: CardType): string {
  const digits = value.replace(/\D/g, "");
  if (cardType === "amex") {
    const p1 = digits.substring(0, 4);
    const p2 = digits.substring(4, 10);
    const p3 = digits.substring(10, 15);
    return [p1, p2, p3].filter(Boolean).join(" ");
  }
  return digits
    .replace(/(.{4})/g, "$1 ")
    .trim()
    .substring(0, 19);
}

export function maskCardNumber(value: string, cardType: CardType): string {
  const digits = value.replace(/\s/g, "");
  if (cardType === "amex") {
    const visible = digits.substring(11, 15);
    return `•••• •••••• ${visible.padEnd(4, "•")}`;
  }
  const visible = digits.substring(12, 16);
  return `•••• •••• •••• ${visible.padEnd(4, "•")}`;
}

export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 2) return digits;
  return `${digits.substring(0, 2)}/${digits.substring(2, 4)}`;
}

export function formatCurrencyAmount(amount: number, currency: Currency): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function getCurrencySymbol(currency: Currency): string {
  const map: Record<Currency, string> = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
  };
  return map[currency];
}

export function generateTransactionId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `tx-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
