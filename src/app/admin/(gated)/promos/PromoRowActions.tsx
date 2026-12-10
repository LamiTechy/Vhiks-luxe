"use client";

import { useTransition } from "react";
import { adminSavePromo, adminDeletePromo } from "../actions";
import type { PromoRow } from "@/lib/admin-data";

export function PromoRowActions({ promo }: { promo: PromoRow }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(() => adminSavePromo({ ...promo, active: !promo.active }))
        }
        className="rounded-full border border-noir/12 px-4 py-1.5 text-[13px] transition hover:border-gold disabled:opacity-50 dark:border-ivory/15"
      >
        {promo.active ? "Pause" : "Activate"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => adminDeletePromo(promo.code))}
        className="rounded-full border border-burgundy/35 px-4 py-1.5 text-[13px] text-burgundy transition hover:bg-burgundy/8 disabled:opacity-50 dark:border-rose/35 dark:text-rose"
      >
        Delete
      </button>
    </div>
  );
}
