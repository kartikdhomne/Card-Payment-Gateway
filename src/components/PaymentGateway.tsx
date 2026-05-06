"use client";

import { useEffect, useCallback, useRef } from "react";
import { usePaymentStore } from "@/store/paymentStore";
import { usePayment } from "@/hooks/usePayment";
import { useFormValidation } from "@/hooks/useFormValidation";
import CardPreview from "./CardPreview";
import CardInput from "./CardInput";
import StatusScreen from "./StatusScreen";
import TransactionHistory from "./TransactionHistory";
import { ShieldCheck, CreditCard, History } from "lucide-react";

export default function PaymentGateway() {
  const store = usePaymentStore();
  const { pay } = usePayment();
  const form = useFormValidation();
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    store.hydrate();
  }, []);

  const isIdle = store.status === "idle";
  const isProcessing = store.status === "processing";
  const isDone = ["success", "failed", "timeout"].includes(store.status);

  const currentTransaction = store.currentTransactionId
    ? store.transactions.find((t) => t.id === store.currentTransactionId)
    : undefined;

  const handleSubmit = useCallback(() => {
    form.touchAll();
    if (!form.isValid) return;
    pay(form.values, false);
  }, [form, pay]);

  const handleRetry = useCallback(() => {
    pay(form.values, true);
  }, [form, pay]);

  const handleReset = useCallback(() => {
    store.resetPaymentFlow();
    form.reset();
    setTimeout(() => firstInputRef.current?.focus(), 50);
  }, [store, form]);

  const handleSelectTransaction = useCallback(
    (id: string) => {
      store.setSelectedTransaction(id === store.selectedTransactionId ? null : id);
    },
    [store]
  );

  const handleClearHistory = useCallback(() => {
    store.resetPaymentFlow();
    store.hydrate();
  }, [store]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800/60 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <CreditCard size={14} className="text-white" />
            </div>
            <span className="font-semibold text-sm tracking-wide">
              PayGate
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck size={13} className="text-emerald-400" />
            256-bit SSL secured
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="flex flex-col gap-5">
            <div>
              <CardPreview
                cardholderName={form.values.cardholderName}
                cardNumber={form.values.cardNumber}
                expiry={form.values.expiry}
                cardType={form.cardType}
                amount={form.values.amount}
                currency={form.values.currency}
              />
            </div>

            <div className="rounded-2xl bg-slate-900/70 border border-slate-800/60 overflow-hidden">
              <div className="px-5 pt-5 pb-3 border-b border-slate-800/40">
                <h1 className="text-base font-semibold text-white">
                  {isDone
                    ? "Payment Result"
                    : isProcessing
                    ? "Processing…"
                    : "Payment Details"}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isDone
                    ? "Transaction complete"
                    : "Enter your card information securely"}
                </p>
              </div>

              <div className="px-5 py-5">
                {(isIdle || isProcessing) && (
                  <CardInput
                    values={form.values}
                    errors={form.errors}
                    cardType={form.cardType}
                    isValid={form.isValid}
                    isProcessing={isProcessing}
                    currentAttempt={store.currentAttempt}
                    maxAttempts={store.maxAttempts}
                    onChange={form.handleChange}
                    onBlur={form.handleBlur}
                    onSubmit={handleSubmit}
                  />
                )}

                {isDone && (
                  <StatusScreen
                    status={store.status}
                    transaction={currentTransaction}
                    currentAttempt={store.currentAttempt}
                    maxAttempts={store.maxAttempts}
                    errorMessage={store.lastError}
                    failReason={store.lastFailReason}
                    onRetry={handleRetry}
                    onReset={handleReset}
                  />
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900/70 border border-slate-800/60 overflow-hidden">
            <div className="px-5 pt-5 pb-3 border-b border-slate-800/40 flex items-center gap-2">
              <History size={15} className="text-slate-400" />
              <h2 className="text-base font-semibold text-white">
                Transaction History
              </h2>
            </div>
            <div className="px-5 py-4 overflow-y-auto max-h-[600px]">
              <TransactionHistory
                transactions={store.transactions}
                selectedId={store.selectedTransactionId}
                onSelect={handleSelectTransaction}
                onClear={handleClearHistory}
              />
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t border-slate-800/40 py-4 text-center text-xs text-slate-600">
        Mock payment gateway · No real transactions · For demonstration only
      </footer>
    </div>
  );
}
