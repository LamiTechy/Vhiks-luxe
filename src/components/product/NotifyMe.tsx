"use client";

import { useState } from "react";
import { Bell, Check } from "lucide-react";

interface Props {
  slug: string;
  size: string;
  productName: string;
}

export function NotifyMe({ slug, size, productName }: Props) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState("error");
      setError("Enter a valid email address.");
      return;
    }
    setState("busy");
    setError("");
    try {
      const res = await fetch("/api/stock-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, size, email }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setState("error");
        setError(data.error ?? "Something went wrong — try again.");
        return;
      }
      setState("done");
    } catch {
      setState("error");
      setError("Network error — check your connection and try again.");
    }
  };

  if (state === "done") {
    return (
      <div className="flex items-center gap-2.5 rounded-card border border-gold/35 bg-gold/8 px-4 py-3.5 text-sm text-gold-deep dark:text-gold">
        <Check size={16} className="shrink-0" aria-hidden />
        We’ll email you the moment {productName} ({size}) is back.
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-card border border-noir/10 p-4 dark:border-ivory/15">
      <p className="flex items-center gap-2 text-sm font-medium">
        <Bell size={15} className="text-gold" aria-hidden />
        Sold out — notify me when it’s back
      </p>
      <div className="mt-3 flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="your@email.com"
          aria-label={`Email for restock alert on ${productName} ${size}`}
          className="w-full rounded-full border border-noir/12 bg-transparent px-4 py-2.5 text-sm outline-none transition placeholder:text-noir/35 focus:border-gold dark:border-ivory/15 dark:placeholder:text-ivory/35"
        />
        <button
          type="submit"
          disabled={state === "busy"}
          className="shrink-0 rounded-full border border-gold/50 px-5 text-sm font-medium text-gold-deep transition hover:bg-gold/10 disabled:opacity-50 dark:text-gold"
        >
          {state === "busy" ? "…" : "Notify me"}
        </button>
      </div>
      {state === "error" && (
        <p role="alert" className="mt-2 text-[12px] text-burgundy dark:text-rose">
          {error}
        </p>
      )}
    </form>
  );
}
