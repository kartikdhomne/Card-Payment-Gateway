import { CardType, FormErrors, FormValues } from "@/types";

export function getCardType(cardNumber: string): CardType {
  const num = cardNumber.replace(/\s/g, "");
  if (/^4/.test(num)) return "visa";
  if (
    /^5[1-5]/.test(num) ||
    /^2(2[2-9][1-9]|[3-6]\d{2}|7[01]\d|720)/.test(num)
  )
    return "mastercard";
  if (/^3[47]/.test(num)) return "amex";
  return "unknown";
}

export function validateCardholderName(value: string): string | undefined {
  if (!value.trim()) return "Cardholder name is required";
  if (value.trim().length < 2) return "Name must be at least 2 characters";
  if (!/^[a-zA-Z\s'-]+$/.test(value.trim()))
    return "Name can only contain letters, spaces, hyphens, apostrophes";
  return undefined;
}

export function validateCardNumber(value: string): string | undefined {
  const digits = value.replace(/\s/g, "");
  if (!digits) return "Card number is required";
  if (!/^\d+$/.test(digits)) return "Card number must contain only digits";
  const type = getCardType(digits);
  if (type === "amex" && digits.length !== 15)
    return "American Express cards must be 15 digits";
  if (type !== "amex" && digits.length !== 16)
    return "Card number must be 16 digits";
  if (!luhnCheck(digits)) return "Invalid card number";
  return undefined;
}

export function validateExpiry(value: string): string | undefined {
  if (!value) return "Expiry date is required";
  if (!/^\d{2}\/\d{2}$/.test(value)) return "Use MM/YY format";
  const [mm, yy] = value.split("/").map(Number);
  if (mm < 1 || mm > 12) return "Invalid month";
  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;
  if (yy < currentYear || (yy === currentYear && mm < currentMonth))
    return "Card has expired";
  return undefined;
}

export function validateCvv(
  value: string,
  cardType: CardType
): string | undefined {
  if (!value) return "CVV is required";
  if (!/^\d+$/.test(value)) return "CVV must contain only digits";
  const requiredLength = cardType === "amex" ? 4 : 3;
  if (value.length !== requiredLength)
    return `CVV must be ${requiredLength} digits${cardType === "amex" ? " for Amex" : ""}`;
  return undefined;
}

export function validateAmount(value: string): string | undefined {
  if (!value) return "Amount is required";
  const num = parseFloat(value);
  if (isNaN(num) || num <= 0) return "Enter a valid positive amount";
  if (num > 1000000) return "Amount exceeds maximum limit";
  return undefined;
}

export function validateForm(
  values: FormValues,
  cardType: CardType
): FormErrors {
  return {
    cardholderName: validateCardholderName(values.cardholderName),
    cardNumber: validateCardNumber(values.cardNumber),
    expiry: validateExpiry(values.expiry),
    cvv: validateCvv(values.cvv, cardType),
    amount: validateAmount(values.amount),
  };
}

export function isFormValid(errors: FormErrors): boolean {
  return Object.values(errors).every((e) => !e);
}

function luhnCheck(num: string): boolean {
  let sum = 0;
  let alternate = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = parseInt(num[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}
