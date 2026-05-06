"use client";

import { Currency, FormErrors, FormValues } from "@/types";
import { CardType } from "@/types";
import clsx from "clsx";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wider text-slate-400"
      >
        {label}
      </label>
      {children}
      <p
        id={`${id}-error`}
        role="alert"
        aria-live="polite"
        className={clsx(
          "text-xs transition-all duration-200 min-h-[16px]",
          error ? "text-red-400" : "text-transparent"
        )}
      >
        {error ?? " "}
      </p>
    </div>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  error?: string;
  rightElement?: React.ReactNode;
}

function Input({ id, error, rightElement, className, ...props }: InputProps) {
  return (
    <div className="relative">
      <input
        id={id}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={!!error}
        className={clsx(
          "w-full px-3 py-2.5 rounded-lg text-sm font-mono",
          "bg-slate-800/60 border text-white placeholder-slate-500",
          "outline-none transition-all duration-200",
          "focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60",
          error
            ? "border-red-500/60 bg-red-950/20"
            : "border-slate-700/60 hover:border-slate-600/60",
          rightElement && "pr-10",
          className
        )}
        {...props}
      />
      {rightElement && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {rightElement}
        </div>
      )}
    </div>
  );
}

const CURRENCIES: { value: Currency; label: string; symbol: string }[] = [
  { value: "INR", label: "INR", symbol: "₹" },
  { value: "USD", label: "USD", symbol: "$" },
  { value: "EUR", label: "EUR", symbol: "€" },
  { value: "GBP", label: "GBP", symbol: "£" },
];

interface CardInputProps {
  values: FormValues;
  errors: FormErrors;
  cardType: CardType;
  isValid: boolean;
  isProcessing: boolean;
  currentAttempt: number;
  maxAttempts: number;
  onChange: (field: keyof FormValues, value: string) => void;
  onBlur: (field: keyof FormValues) => void;
  onSubmit: () => void;
}

export default function CardInput({
  values,
  errors,
  cardType,
  isValid,
  isProcessing,
  currentAttempt,
  maxAttempts,
  onChange,
  onBlur,
  onSubmit,
}: CardInputProps) {
  const [cvvVisible, setCvvVisible] = useState(false);
  const maxCvv = cardType === "amex" ? 4 : 3;
  const canSubmit = isValid && !isProcessing;

  return (
    <div className="flex flex-col gap-4">
      <Field id="cardholderName" label="Cardholder Name" error={errors.cardholderName}>
        <Input
          id="cardholderName"
          type="text"
          placeholder="John Smith"
          autoComplete="cc-name"
          value={values.cardholderName}
          error={errors.cardholderName}
          disabled={isProcessing}
          onChange={(e) => onChange("cardholderName", e.target.value)}
          onBlur={() => onBlur("cardholderName")}
          className="font-sans"
        />
      </Field>

      <Field id="cardNumber" label="Card Number" error={errors.cardNumber}>
        <div className="relative">
          <Input
            id="cardNumber"
            type="text"
            placeholder="1234 5678 9012 3456"
            autoComplete="cc-number"
            inputMode="numeric"
            value={values.cardNumber}
            error={errors.cardNumber}
            disabled={isProcessing}
            maxLength={cardType === "amex" ? 17 : 19}
            onChange={(e) => onChange("cardNumber", e.target.value)}
            onBlur={() => onBlur("cardNumber")}
          />
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field id="expiry" label="Expiry (MM/YY)" error={errors.expiry}>
          <Input
            id="expiry"
            type="text"
            placeholder="MM/YY"
            autoComplete="cc-exp"
            inputMode="numeric"
            value={values.expiry}
            error={errors.expiry}
            disabled={isProcessing}
            maxLength={5}
            onChange={(e) => onChange("expiry", e.target.value)}
            onBlur={() => onBlur("expiry")}
          />
        </Field>

        <Field id="cvv" label={`CVV${cardType === "amex" ? " (4 digits)" : ""}`} error={errors.cvv}>
          <Input
            id="cvv"
            type={cvvVisible ? "text" : "password"}
            placeholder={"•".repeat(maxCvv)}
            autoComplete="cc-csc"
            inputMode="numeric"
            value={values.cvv}
            error={errors.cvv}
            disabled={isProcessing}
            maxLength={maxCvv}
            onChange={(e) => onChange("cvv", e.target.value)}
            onBlur={() => onBlur("cvv")}
            rightElement={
              <button
                type="button"
                onClick={() => setCvvVisible((v) => !v)}
                className="text-slate-400 hover:text-slate-200 transition-colors"
                tabIndex={-1}
                aria-label={cvvVisible ? "Hide CVV" : "Show CVV"}
              >
                {cvvVisible ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            }
          />
        </Field>
      </div>

      <Field id="amount" label="Amount" error={errors.amount}>
        <div className="flex gap-2">
          <select
            id="currency"
            aria-label="Currency"
            value={values.currency}
            disabled={isProcessing}
            onChange={(e) => onChange("currency", e.target.value as Currency)}
            className={clsx(
              "px-3 py-2.5 rounded-lg text-sm font-mono",
              "bg-slate-800/60 border border-slate-700/60 text-white",
              "outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60",
              "transition-all duration-200 cursor-pointer w-24 shrink-0"
            )}
          >
            {CURRENCIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.symbol} {c.label}
              </option>
            ))}
          </select>
          <Input
            id="amount"
            type="number"
            placeholder="0.00"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            value={values.amount}
            error={errors.amount}
            disabled={isProcessing}
            onChange={(e) => onChange("amount", e.target.value)}
            onBlur={() => onBlur("amount")}
            className="flex-1"
          />
        </div>
      </Field>

      <button
        type="button"
        disabled={!canSubmit}
        onClick={onSubmit}
        aria-label="Pay now"
        aria-disabled={!canSubmit}
        className={clsx(
          "mt-2 w-full py-3 rounded-xl text-sm font-semibold tracking-wide",
          "transition-all duration-200",
          canSubmit
            ? "bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] text-white cursor-pointer shadow-lg shadow-indigo-900/40"
            : "bg-slate-700/60 text-slate-500 cursor-not-allowed"
        )}
      >
        {isProcessing ? "Processing…" : "Pay Now"}
      </button>

      {currentAttempt > 0 && (
        <p className="text-center text-xs text-slate-500" aria-live="polite">
          Attempt {currentAttempt} of {maxAttempts}
        </p>
      )}
    </div>
  );
}
