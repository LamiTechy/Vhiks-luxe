"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Minus, Plus } from "lucide-react";
import { adminSetStock } from "../actions";

export function StockRow({ slug, size, stock }: { slug: string; size: string; stock: number }) {
  const [pending, startTransition] = useTransition();
  const [local, setLocal] = useState(stock);
  const [error, setError] = useState<string | null>(null);

  const apply = (next: number) => {
    if (next < 0 || next > 9999) return;
    setLocal(next);
    setError(null);
    startTransition(async () => {
      try {
        await adminSetStock(slug, size, next);
      } catch (e) {
        setLocal(stock);
        setError(e instanceof Error ? e.message : "Failed");
      }
    });
  };

  const tone =
    local === 0
      ? "text-burgundy dark:text-rose"
      : local <= 3
        ? "text-gold-deep dark:text-gold"
        : "opacity-70";

  return (
    <div className="flex items-center gap-3">
      <span className="w-16 text-sm tabular-nums opacity-60">{size}</span>
      <div className="flex items-center gap-1 rounded-full border border-noir/10 px-1 py-0.5 dark:border-ivory/15">
        <button
          type="button"
          aria-label={`Decrease ${size} stock`}
          disabled={pending || local <= 0}
          onClick={() => apply(local - 1)}
          className="rounded-full p-1.5 transition hover:bg-noir/5 disabled:opacity-30 dark:hover:bg-ivory/10"
        >
          <Minus size={13} aria-hidden />
        </button>
        <span className={`w-10 text-center text-sm font-semibold tabular-nums ${tone}`}>
          {pending ? <LoaderCircle size={13} className="mx-auto animate-spin" aria-hidden /> : local}
        </span>
        <button
          type="button"
          aria-label={`Increase ${size} stock`}
          disabled={pending}
          onClick={() => apply(local + 1)}
          className="rounded-full p-1.5 transition hover:bg-noir/5 disabled:opacity-30 dark:hover:bg-ivory/10"
        >
          <Plus size={13} aria-hidden />
        </button>
      </div>
      {error && <span className="text-[12px] text-burgundy dark:text-rose">{error}</span>}
    </div>
  );
}
