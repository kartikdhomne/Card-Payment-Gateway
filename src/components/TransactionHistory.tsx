"use client";

import { Transaction } from "@/types";
import { formatCurrencyAmount, formatTimestamp } from "@/utils/formatters";
import clsx from "clsx";
import {
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  History,
  Trash2,
} from "lucide-react";
import { clearTransactions } from "@/utils/storage";

interface TransactionHistoryProps {
  transactions: Transaction[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClear: () => void;
}

const STATUS_CONFIG = {
  success: {
    icon: CheckCircle2,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    label: "Success",
    pillClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  },
  failed: {
    icon: XCircle,
    color: "text-red-400",
    bg: "bg-red-500/10",
    label: "Failed",
    pillClass: "bg-red-500/15 text-red-400 border-red-500/20",
  },
  timeout: {
    icon: Clock,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    label: "Timeout",
    pillClass: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  },
};

export default function TransactionHistory({
  transactions,
  selectedId,
  onSelect,
  onClear,
}: TransactionHistoryProps) {
  const handleClear = () => {
    clearTransactions();
    onClear();
  };

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
        <History className="w-8 h-8 text-slate-600" />
        <p className="text-sm text-slate-500">No transactions yet</p>
        <p className="text-xs text-slate-600">
          Completed payments will appear here
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-slate-500">
          {transactions.length} transaction{transactions.length !== 1 ? "s" : ""}
        </span>
        <button
          onClick={handleClear}
          className="flex items-center gap-1 text-xs text-slate-600 hover:text-red-400 transition-colors"
          title="Clear all history"
        >
          <Trash2 size={12} />
          Clear
        </button>
      </div>

      <ul className="space-y-2" role="list" aria-label="Transaction history">
        {transactions.map((tx) => {
          const cfg = STATUS_CONFIG[tx.status];
          const Icon = cfg.icon;
          const isSelected = tx.id === selectedId;

          return (
            <li key={tx.id}>
              <button
                onClick={() => onSelect(tx.id)}
                aria-expanded={isSelected}
                aria-label={`Transaction ${tx.id.slice(0, 8)}, ${tx.status}, ${formatCurrencyAmount(tx.amount, tx.currency)}`}
                className={clsx(
                  "w-full text-left rounded-xl border px-3 py-3",
                  "transition-all duration-200 group",
                  isSelected
                    ? "border-indigo-500/40 bg-indigo-500/5"
                    : "border-slate-700/40 hover:border-slate-600/60 bg-slate-800/30 hover:bg-slate-800/50"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={clsx("p-1.5 rounded-lg", cfg.bg)}>
                    <Icon className={clsx("w-4 h-4", cfg.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-slate-500 truncate">
                        {tx.id.slice(0, 12)}…
                      </span>
                      <span
                        className={clsx(
                          "text-[10px] px-2 py-0.5 rounded-full border font-medium shrink-0",
                          cfg.pillClass
                        )}
                      >
                        {cfg.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className="text-sm font-semibold text-white">
                        {formatCurrencyAmount(tx.amount, tx.currency)}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {formatTimestamp(tx.timestamp)}
                      </span>
                    </div>
                  </div>
                  <ChevronRight
                    className={clsx(
                      "w-4 h-4 text-slate-600 transition-transform duration-200",
                      isSelected && "rotate-90"
                    )}
                  />
                </div>

                {isSelected && (
                  <div className="mt-3 pt-3 border-t border-slate-700/40 space-y-1.5 text-xs animate-fade-in">
                    <DetailRow label="Card" value={`•••• ${tx.last4} (${tx.cardType.toUpperCase()})`} />
                    <DetailRow label="Cardholder" value={tx.cardholderName} />
                    <DetailRow label="Attempt" value={`${tx.attempt} of 3`} />
                    {tx.reason && <DetailRow label="Reason" value={tx.reason} highlight />}
                    <DetailRow
                      label="Full ID"
                      value={
                        <span className="font-mono text-[9px] break-all">{tx.id}</span>
                      }
                    />
                  </div>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function DetailRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between items-start gap-2">
      <span className="text-slate-500 shrink-0">{label}</span>
      <span
        className={clsx(
          "text-right",
          highlight ? "text-red-400" : "text-slate-300"
        )}
      >
        {value}
      </span>
    </div>
  );
}
