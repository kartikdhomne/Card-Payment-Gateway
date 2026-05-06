"use client";

import { useEffect, useRef } from "react";
import { PaymentStatus, Transaction } from "@/types";
import { formatCurrencyAmount } from "@/utils/formatters";
import clsx from "clsx";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  RefreshCw,
  ArrowLeft,
  ShieldAlert,
} from "lucide-react";

interface StatusScreenProps {
  status: PaymentStatus;
  transaction?: Transaction;
  currentAttempt: number;
  maxAttempts: number;
  errorMessage: string | null;
  failReason: string | null;
  onRetry: () => void;
  onReset: () => void;
}

export default function StatusScreen({
  status,
  transaction,
  currentAttempt,
  maxAttempts,
  errorMessage,
  failReason,
  onRetry,
  onReset,
}: StatusScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [status]);

  const canRetry = currentAttempt < maxAttempts;
  const retriesExhausted = currentAttempt >= maxAttempts;

  return (
    <div
      className="flex flex-col items-center justify-center text-center py-8 px-4 gap-5 animate-slide-up"
      role="status"
      aria-live="polite"
    >
      {status === "processing" && (
        <>
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-indigo-500/20 animate-ping" />
          </div>
          <div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-lg font-semibold text-white outline-none"
            >
              Processing Payment
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Please wait — do not close this window
            </p>
            {currentAttempt > 0 && (
              <p className="text-xs text-slate-500 mt-2">
                Attempt {currentAttempt} of {maxAttempts}
              </p>
            )}
          </div>
          {transaction && (
            <TxIdBadge id={transaction.id} />
          )}
        </>
      )}

      {status === "success" && transaction && (
        <>
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-lg font-semibold text-emerald-400 outline-none"
            >
              Payment Successful
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {formatCurrencyAmount(transaction.amount, transaction.currency)}{" "}
              charged to card ending {transaction.last4}
            </p>
          </div>
          <TxIdBadge id={transaction.id} />
          <div className="w-full max-w-xs space-y-2 text-left rounded-xl bg-slate-800/50 border border-slate-700/40 p-4">
            <DetailRow label="Cardholder" value={transaction.cardholderName} />
            <DetailRow
              label="Amount"
              value={formatCurrencyAmount(transaction.amount, transaction.currency)}
            />
            <DetailRow
              label="Status"
              value={
                <span className="text-emerald-400 font-semibold">Success</span>
              }
            />
            <DetailRow
              label="Date"
              value={new Date(transaction.timestamp).toLocaleString()}
            />
          </div>
          <button
            onClick={onReset}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mt-2"
          >
            <ArrowLeft size={14} />
            Make another payment
          </button>
        </>
      )}

      {status === "failed" && (
        <>
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
            <XCircle className="w-8 h-8 text-red-400" />
          </div>
          <div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-lg font-semibold text-red-400 outline-none"
            >
              Payment Failed
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {failReason || errorMessage || "Your payment could not be processed"}
            </p>
            {currentAttempt > 0 && (
              <p className="text-xs text-slate-500 mt-2">
                Attempt {currentAttempt} of {maxAttempts}
              </p>
            )}
          </div>
          {transaction && <TxIdBadge id={transaction.id} />}

          {retriesExhausted ? (
            <div className="flex flex-col items-center gap-3 w-full max-w-xs">
              <div className="flex items-center gap-2 text-amber-400 text-xs bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                <ShieldAlert size={14} />
                Maximum retry attempts reached
              </div>
              <button
                onClick={onReset}
                className="w-full py-2.5 rounded-xl text-sm font-medium bg-slate-700/60 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                Start New Payment
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 w-full max-w-xs">
              <button
                onClick={onRetry}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                <RefreshCw size={14} />
                Retry Payment
              </button>
              <button
                onClick={onReset}
                className="w-full py-2.5 rounded-xl text-sm font-medium bg-slate-700/40 hover:bg-slate-700/60 text-slate-400 transition-colors"
              >
                Start New Payment
              </button>
            </div>
          )}
        </>
      )}

      {status === "timeout" && (
        <>
          <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center">
            <Clock className="w-8 h-8 text-amber-400" />
          </div>
          <div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="text-lg font-semibold text-amber-400 outline-none"
            >
              Request Timed Out
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              No response received within 6 seconds
            </p>
            {currentAttempt > 0 && (
              <p className="text-xs text-slate-500 mt-2">
                Attempt {currentAttempt} of {maxAttempts}
              </p>
            )}
          </div>
          {transaction && <TxIdBadge id={transaction.id} />}

          {retriesExhausted ? (
            <div className="flex flex-col items-center gap-3 w-full max-w-xs">
              <div className="flex items-center gap-2 text-amber-400 text-xs bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                <ShieldAlert size={14} />
                Maximum retry attempts reached
              </div>
              <button
                onClick={onReset}
                className="w-full py-2.5 rounded-xl text-sm font-medium bg-slate-700/60 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                Start New Payment
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 w-full max-w-xs">
              <button
                onClick={onRetry}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                <RefreshCw size={14} />
                Retry Payment
              </button>
              <button
                onClick={onReset}
                className="w-full py-2.5 rounded-xl text-sm font-medium bg-slate-700/40 hover:bg-slate-700/60 text-slate-400 transition-colors"
              >
                Start New Payment
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function TxIdBadge({ id }: { id: string }) {
  return (
    <div className="font-mono text-[10px] text-slate-500 bg-slate-800/60 rounded px-3 py-1.5 border border-slate-700/40 break-all text-center max-w-full">
      TXN: {id}
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex justify-between items-center text-xs">
      <span className="text-slate-500">{label}</span>
      <span className="text-slate-300 font-medium">{value}</span>
    </div>
  );
}
