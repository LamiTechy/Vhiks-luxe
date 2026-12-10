"use client";

import { useState, useTransition } from "react";
import { LoaderCircle } from "lucide-react";
import { adminSetOrderStatus } from "../actions";
import type { OrderStatus } from "@/lib/types";

const TRANSITIONS: Record<string, { label: string; next: OrderStatus }[]> = {
  pending: [
    { label: "Confirm payment", next: "confirmed" },
    { label: "Cancel", next: "cancelled" },
  ],
  confirmed: [
    { label: "Mark packed", next: "packed" },
    { label: "Cancel", next: "cancelled" },
  ],
  packed: [{ label: "Dispatch", next: "out" }],
  out: [{ label: "Mark delivered", next: "delivered" }],
  delivered: [],
  cancelled: [],
};

export function OrderActions({
  reference,
  status,
}: {
  reference: string;
  status: OrderStatus;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const actions = TRANSITIONS[status] ?? [];

  if (actions.length === 0) {
    return (
      <p className="mt-3 text-[12px] opacity-45">
        {status === "delivered" ? "Completed." : "Cancelled — no further actions."}
      </p>
    );
  }

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {actions.map((a) => (
        <button
          key={a.next}
          type="button"
          disabled={pending}
          onClick={() => {
            setError(null);
            startTransition(async () => {
              try {
                await adminSetOrderStatus(reference, a.next);
              } catch {
                setError("Failed — try again.");
              }
            });
          }}
          className={`flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-[13px] font-medium transition disabled:opacity-50 ${
            a.next === "cancelled"
              ? "border-burgundy/40 text-burgundy hover:bg-burgundy/8 dark:border-rose/40 dark:text-rose"
              : "border-gold/50 text-gold-deep hover:bg-gold/10 dark:text-gold"
          }`}
        >
          {pending && <LoaderCircle size={12} className="animate-spin" aria-hidden />}
          {a.label}
        </button>
      ))}
      {error && <span className="text-[12px] text-burgundy dark:text-rose">{error}</span>}
    </div>
  );
}
