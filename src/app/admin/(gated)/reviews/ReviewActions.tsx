"use client";

import { useTransition } from "react";
import { adminModerateReview } from "../actions";

export function ReviewActions({ id, verified }: { id: string; verified: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 gap-2">
      {!verified && (
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(() => adminModerateReview(id, true))}
          className="rounded-full border border-emerald-600/40 px-4 py-1.5 text-[13px] text-emerald-700 transition hover:bg-emerald-600/8 disabled:opacity-50 dark:text-emerald-400"
        >
          Approve
        </button>
      )}
      {verified && (
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(() => adminModerateReview(id, false))}
          className="rounded-full border border-noir/12 px-4 py-1.5 text-[13px] transition hover:border-gold disabled:opacity-50 dark:border-ivory/15"
        >
          Unverify
        </button>
      )}
    </div>
  );
}
