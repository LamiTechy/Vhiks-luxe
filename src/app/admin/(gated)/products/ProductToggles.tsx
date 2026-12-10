"use client";

import { useTransition } from "react";
import { adminToggleProduct } from "../actions";

export function ProductToggles({ slug, featured }: { slug: string; featured: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(() => adminToggleProduct(slug, "featured", !featured))
        }
        className={`rounded-full border px-4 py-1.5 text-[13px] transition disabled:opacity-50 ${
          featured
            ? "border-gold bg-gold/15 text-gold-deep dark:text-gold"
            : "border-noir/12 hover:border-gold/50 dark:border-ivory/15"
        }`}
      >
        {featured ? "Unfeature" : "Feature"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(() => adminToggleProduct(slug, "archived", true))
        }
        className="rounded-full border border-noir/12 px-4 py-1.5 text-[13px] text-burgundy transition hover:bg-burgundy/8 disabled:opacity-50 dark:border-ivory/15 dark:text-rose"
      >
        Archive
      </button>
    </div>
  );
}
