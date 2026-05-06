import { create } from "zustand";
import { PaymentState, PaymentStatus, Transaction } from "@/types";
import { loadTransactions, saveTransactions } from "@/utils/storage";

interface PaymentStore extends PaymentState {
  setStatus: (status: PaymentStatus) => void;
  setTransactionId: (id: string | null) => void;
  incrementAttempt: () => void;
  resetAttempts: () => void;
  setLastError: (error: string | null) => void;
  setLastFailReason: (reason: string | null) => void;
  addOrUpdateTransaction: (tx: Transaction) => void;
  setSelectedTransaction: (id: string | null) => void;
  resetPaymentFlow: () => void;
  hydrate: () => void;
}

const initialState: PaymentState = {
  status: "idle",
  currentTransactionId: null,
  currentAttempt: 0,
  maxAttempts: 3,
  lastError: null,
  lastFailReason: null,
  transactions: [],
  selectedTransactionId: null,
};

export const usePaymentStore = create<PaymentStore>((set, get) => ({
  ...initialState,

  setStatus: (status) => set({ status }),

  setTransactionId: (id) => set({ currentTransactionId: id }),

  incrementAttempt: () =>
    set((state) => ({ currentAttempt: state.currentAttempt + 1 })),

  resetAttempts: () => set({ currentAttempt: 0 }),

  setLastError: (error) => set({ lastError: error }),

  setLastFailReason: (reason) => set({ lastFailReason: reason }),

  addOrUpdateTransaction: (tx) => {
    const { transactions } = get();
    const existing = transactions.findIndex((t) => t.id === tx.id);
    let updated: Transaction[];
    if (existing >= 0) {
      updated = [...transactions];
      updated[existing] = tx;
    } else {
      updated = [tx, ...transactions];
    }
    if (updated.length > 100) updated = updated.slice(0, 100);
    saveTransactions(updated);
    set({ transactions: updated });
  },

  setSelectedTransaction: (id) => set({ selectedTransactionId: id }),

  resetPaymentFlow: () =>
    set({
      status: "idle",
      currentTransactionId: null,
      currentAttempt: 0,
      lastError: null,
      lastFailReason: null,
      selectedTransactionId: null,
    }),

  hydrate: () => {
    const transactions = loadTransactions();
    set({ transactions });
  },
}));
