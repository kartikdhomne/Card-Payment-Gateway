"use client";

import { useCallback, useRef } from "react";
import { usePaymentStore } from "@/store/paymentStore";
import { FormValues, GatewayResponse, PaymentPayload, Transaction } from "@/types";
import { getCardType } from "@/utils/validators";
import { generateTransactionId } from "@/utils/formatters";

const TIMEOUT_MS = 6000;

export function usePayment() {
  const store = usePaymentStore();
  const abortControllerRef = useRef<AbortController | null>(null);

  const pay = useCallback(
    async (formValues: FormValues, isRetry = false) => {
      if (store.status === "processing") return;

      let txId = store.currentTransactionId;
      if (!isRetry || !txId) {
        txId = generateTransactionId();
        store.setTransactionId(txId);
        store.resetAttempts();
      }

      store.incrementAttempt();
      store.setStatus("processing");
      store.setLastError(null);
      store.setLastFailReason(null);

      const cardType = getCardType(formValues.cardNumber);
      const digits = formValues.cardNumber.replace(/\s/g, "");
      const last4 = digits.slice(-4);
      const attemptNumber = store.currentAttempt + (isRetry ? 0 : 0); // already incremented

      const payload: PaymentPayload = {
        transactionId: txId,
        cardNumber: digits,
        cardholderName: formValues.cardholderName,
        expiry: formValues.expiry,
        cvv: formValues.cvv,
        amount: parseFloat(formValues.amount),
        currency: formValues.currency,
        attempt: store.currentAttempt,
      };

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

      try {
        const res = await fetch("/api/pay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!res.ok) {
          throw new Error(`Server error: ${res.status}`);
        }

        const data: GatewayResponse = await res.json();

        const tx: Transaction = {
          id: txId,
          amount: payload.amount,
          currency: payload.currency,
          status: data.status === "success" ? "success" : "failed",
          reason: data.reason,
          timestamp: new Date().toISOString(),
          attempt: store.currentAttempt,
          cardholderName: payload.cardholderName,
          last4,
          cardType,
        };

        store.addOrUpdateTransaction(tx);

        if (data.status === "success") {
          store.setStatus("success");
        } else {
          store.setStatus("failed");
          store.setLastFailReason(data.reason ?? "Payment was declined");
        }
      } catch (err: unknown) {
        clearTimeout(timeoutId);

        const isAbort =
          err instanceof DOMException && err.name === "AbortError";

        const tx: Transaction = {
          id: txId,
          amount: payload.amount,
          currency: payload.currency,
          status: isAbort ? "timeout" : "failed",
          reason: isAbort
            ? "Request timed out after 6 seconds"
            : "Network error. Please try again.",
          timestamp: new Date().toISOString(),
          attempt: store.currentAttempt,
          cardholderName: payload.cardholderName,
          last4,
          cardType,
        };

        store.addOrUpdateTransaction(tx);
        store.setStatus(isAbort ? "timeout" : "failed");
        store.setLastError(
          isAbort
            ? "Request timed out after 6 seconds"
            : "Network error. Please check your connection."
        );
      }
    },
    [store]
  );

  const cancel = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  return { pay, cancel };
}
