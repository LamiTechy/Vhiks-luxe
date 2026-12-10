"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Plus } from "lucide-react";
import { adminSavePromo } from "../actions";

export function PromoForm() {
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState("10");
  const [label, setLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setDone(false);
    startTransition(async () => {
      try {
        await adminSavePromo({
          code: code.trim().toUpperCase(),
          percent: Number(percent),
          label: label.trim() || `${percent}% off`,
          active: true,
        });
        setDone(true);
        setCode("");
        setLabel("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save.");
      }
    });
  };

  return (
    <form onSubmit={submit} className="mt-4 flex flex-wrap items-end gap-3">
      <label className="block">
        <span className="label text-[9px] opacity-55">Code</span>
        <input
          required
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="FLASH20"
          className="mt-1.5 w-40 rounded-card border border-noir/12 bg-transparent px-3.5 py-2.5 font-display tracking-wider outline-none focus:border-gold dark:border-ivory/15"
        />
      </label>
      <label className="block">
        <span className="label text-[9px] opacity-55">Percent</span>
        <input
          required
          type="number"
          min={1}
          max={90}
          value={percent}
          onChange={(e) => setPercent(e.target.value)}
          className="mt-1.5 w-24 rounded-card border border-noir/12 bg-transparent px-3.5 py-2.5 tabular-nums outline-none focus:border-gold dark:border-ivory/15"
        />
      </label>
      <label className="block min-w-48 flex-1">
        <span className="label text-[9px] opacity-55">Label</span>
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Flash sale — 20% off"
          className="mt-1.5 w-full rounded-card border border-noir/12 bg-transparent px-3.5 py-2.5 outline-none focus:border-gold dark:border-ivory/15"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="mist flex items-center gap-1.5 rounded-full bg-noir px-5 py-2.5 text-sm font-semibold text-ivory transition hover:opacity-90 disabled:opacity-50 dark:bg-gold dark:text-noir"
      >
        {pending ? <LoaderCircle size={14} className="animate-spin" aria-hidden /> : <Plus size={14} aria-hidden />}
        Add
      </button>
      {done && <span className="text-[13px] text-emerald-700 dark:text-emerald-400">Saved.</span>}
      {error && <span className="text-[13px] text-burgundy dark:text-rose">{error}</span>}
    </form>
  );
}
