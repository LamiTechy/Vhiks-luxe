"use client";

import { useSyncExternalStore, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Search, Truck } from "lucide-react";
import { formatDate } from "@/lib/format";

interface StoredOrder {
  reference: string;
  at: string;
}

const EMPTY: StoredOrder[] = [];

// localStorage as an external store — parse only when the raw value changes
// so getSnapshot returns a stable reference (avoids render loops)
let lastRaw: string | null = null;
let cached: StoredOrder[] = EMPTY;

function readRecent(): StoredOrder[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem("vhiks-orders");
  } catch {
    raw = null;
  }
  if (raw !== lastRaw) {
    lastRaw = raw;
    try {
      cached = raw ? (JSON.parse(raw) as StoredOrder[]) : EMPTY;
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}

function subscribe(onStoreChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === "vhiks-orders") onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

export function TrackView() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recent = useSyncExternalStore(subscribe, readRecent, () => EMPTY);

  const lookup = (ref: string) => {
    const trimmed = ref.trim().toUpperCase();
    if (!/^VK-[A-Z0-9]{6}$/.test(trimmed)) {
      setError("References look like VK-XXXXXX — check your receipt.");
      return;
    }
    setError(null);
    router.push(`/order/${trimmed}`);
  };

  return (
    <div className="mx-auto max-w-2xl px-6 pb-24 pt-8 sm:px-10">
      <p className="label text-[10px] text-gold-deep dark:text-gold">Order tracking</p>
      <h1 className="mt-2.5 font-display text-4xl leading-tight sm:text-5xl">Track your order</h1>
      <p className="mt-2 text-sm opacity-60">
        Enter the reference from your receipt or confirmation email.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(value);
        }}
        className="mt-7"
      >
        <div className="flex gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-card border border-noir/12 px-4 py-3.5 dark:border-ivory/15">
            <Search size={16} className="shrink-0 text-gold" aria-hidden />
            <input
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError(null);
              }}
              placeholder="VK-XXXXXX"
              aria-label="Order reference"
              autoCapitalize="characters"
              spellCheck={false}
              className="w-full bg-transparent font-display text-lg tracking-wider outline-none placeholder:text-noir/30 dark:placeholder:text-ivory/30"
            />
          </div>
          <button
            type="submit"
            className="mist flex shrink-0 items-center gap-2 rounded-card bg-noir px-6 text-sm font-semibold text-ivory transition hover:opacity-90 dark:bg-gold dark:text-noir"
          >
            Track
            <ArrowRight size={15} aria-hidden />
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-[13px] text-burgundy dark:text-rose">
            {error}
          </p>
        )}
      </form>

      {recent.length > 0 && (
        <section className="mt-10">
          <h2 className="label text-[10px] opacity-55">Recent on this device</h2>
          <ul className="mt-4 space-y-3">
            {recent.map((o) => (
              <li key={o.reference}>
                <button
                  type="button"
                  onClick={() => lookup(o.reference)}
                  className="group flex w-full items-center justify-between gap-4 rounded-card border border-noir/8 px-5 py-4 text-left transition hover:border-gold dark:border-ivory/10"
                >
                  <span className="flex items-center gap-3">
                    <Truck size={16} className="shrink-0 text-gold" aria-hidden />
                    <span>
                      <span className="block font-display text-lg tracking-wider">
                        {o.reference}
                      </span>
                      <span className="text-[12px] opacity-50">Placed {formatDate(o.at)}</span>
                    </span>
                  </span>
                  <ArrowRight
                    size={15}
                    className="shrink-0 opacity-40 transition group-hover:translate-x-0.5 group-hover:opacity-80"
                    aria-hidden
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {recent.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-12 rounded-card border border-dashed border-noir/15 px-5 py-10 text-center dark:border-ivory/15"
        >
          <p className="text-sm opacity-60">
            No orders on this device yet — your references will appear here after checkout.
          </p>
        </motion.div>
      )}
    </div>
  );
}
