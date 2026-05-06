"use client";

import { CardType, Currency } from "@/types";
import { maskCardNumber, getCurrencySymbol } from "@/utils/formatters";
import clsx from "clsx";

interface CardPreviewProps {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cardType: CardType;
  amount: string;
  currency: Currency;
}

const CARD_TYPE_LABELS: Record<CardType, string> = {
  visa: "VISA",
  mastercard: "MASTERCARD",
  amex: "AMEX",
  unknown: "CARD",
};

const CARD_GRADIENTS: Record<CardType, string> = {
  visa: "from-[#1a1f71] via-[#0d47a1] to-[#1565c0]",
  mastercard: "from-[#1a1a1a] via-[#2d2d2d] to-[#1a1a1a]",
  amex: "from-[#006fcf] via-[#0077b6] to-[#0096c7]",
  unknown: "from-[#1a1a2e] via-[#16213e] to-[#0f3460]",
};

export default function CardPreview({
  cardholderName,
  cardNumber,
  expiry,
  cardType,
  amount,
  currency,
}: CardPreviewProps) {
  const masked = maskCardNumber(cardNumber, cardType);
  const displayName = cardholderName.trim().toUpperCase() || "YOUR NAME";
  const displayExpiry = expiry || "MM/YY";
  const hasAmount = amount && parseFloat(amount) > 0;

  return (
    <div
      className={clsx(
        "relative rounded-2xl p-5 text-white overflow-hidden",
        "bg-gradient-to-br",
        CARD_GRADIENTS[cardType],
        "shadow-2xl transition-all duration-500 select-none"
      )}
      style={{ minHeight: "180px", aspectRatio: "1.586" }}
      aria-label="Card preview"
    >
      <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full border border-white/10" />
      <div className="absolute -bottom-10 right-8 w-44 h-44 rounded-full border border-white/[0.06]" />
      <div className="absolute top-12 -left-6 w-20 h-20 rounded-full border border-white/[0.08]" />

      <div className="absolute top-4 right-4">
        <span
          className={clsx(
            "font-mono text-[10px] font-bold tracking-widest px-2 py-1 rounded",
            cardType === "visa" && "bg-white/20",
            cardType === "mastercard" && "bg-white/20",
            cardType === "amex" && "bg-white/20",
            cardType === "unknown" && "bg-white/10"
          )}
        >
          {CARD_TYPE_LABELS[cardType]}
        </span>
      </div>

      {hasAmount && (
        <div className="absolute top-4 left-5 text-white/70 text-xs font-mono">
          {getCurrencySymbol(currency)}
          {parseFloat(amount).toFixed(2)} {currency}
        </div>
      )}

      <div className="mt-6 mb-4">
        <div
          className="w-9 h-7 rounded bg-gradient-to-br from-yellow-300 to-yellow-500 border border-yellow-400/30"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(0,0,0,.1) 0px, rgba(0,0,0,.1) 1px, transparent 1px, transparent 6px)",
          }}
        />
      </div>

      <div className="font-mono text-[15px] tracking-[0.18em] mb-4 text-white/90 transition-all duration-300">
        {masked}
      </div>

      <div className="flex justify-between items-end">
        <div>
          <div className="text-[9px] text-white/50 uppercase tracking-widest mb-0.5">
            Cardholder Name
          </div>
          <div className="font-mono text-[11px] tracking-wider truncate max-w-[160px]">
            {displayName}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[9px] text-white/50 uppercase tracking-widest mb-0.5">
            Expires
          </div>
          <div className="font-mono text-[11px] tracking-wider">
            {displayExpiry}
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 right-14 opacity-20">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z" />
        </svg>
      </div>
    </div>
  );
}
