"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Plus, Trash2 } from "lucide-react";
import { adminSaveZones } from "../actions";
import type { DeliveryZone } from "@/lib/admin-data";

export function ZoneEditor({ initial }: { initial: DeliveryZone[] }) {
  const [zones, setZones] = useState<DeliveryZone[]>(initial);
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (id: string, patch: Partial<DeliveryZone>) =>
    setZones((zs) => zs.map((z) => (z.id === id ? { ...z, ...patch } : z)));

  const save = () => {
    setSaved(false);
    setError(null);
    startTransition(async () => {
      try {
        await adminSaveZones(zones);
        setSaved(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save.");
      }
    });
  };

  return (
    <div className="space-y-3">
      {zones.map((z) => (
        <div
          key={z.id}
          className="flex flex-wrap items-end gap-3 rounded-card border border-noir/8 p-4 dark:border-ivory/10"
        >
          <label className="block min-w-44 flex-1">
            <span className="label text-[9px] opacity-55">Label</span>
            <input
              value={z.label}
              onChange={(e) => update(z.id, { label: e.target.value })}
              className="mt-1.5 w-full rounded-card border border-noir/12 bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-gold dark:border-ivory/15"
            />
          </label>
          <label className="block w-32">
            <span className="label text-[9px] opacity-55">Fee (₦)</span>
            <input
              type="number"
              min={0}
              value={z.fee}
              onChange={(e) => update(z.id, { fee: Number(e.target.value) })}
              className="mt-1.5 w-full rounded-card border border-noir/12 bg-transparent px-3.5 py-2.5 text-sm tabular-nums outline-none focus:border-gold dark:border-ivory/15"
            />
          </label>
          <label className="block min-w-40 flex-1">
            <span className="label text-[9px] opacity-55">Hint</span>
            <input
              value={z.hint}
              onChange={(e) => update(z.id, { hint: e.target.value })}
              className="mt-1.5 w-full rounded-card border border-noir/12 bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-gold dark:border-ivory/15"
            />
          </label>
          <label className="flex items-center gap-2 pb-2.5 text-sm">
            <input
              type="checkbox"
              checked={z.active}
              onChange={(e) => update(z.id, { active: e.target.checked })}
              className="h-4 w-4 accent-[#C9A96A]"
            />
            Active
          </label>
          <button
            type="button"
            aria-label={`Remove ${z.label}`}
            onClick={() => setZones((zs) => zs.filter((x) => x.id !== z.id))}
            className="rounded-full border border-burgundy/30 p-2.5 text-burgundy transition hover:bg-burgundy/8 dark:border-rose/30 dark:text-rose"
          >
            <Trash2 size={14} aria-hidden />
          </button>
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() =>
            setZones((zs) => [
              ...zs,
              {
                id: `zone_${Date.now()}`,
                label: "New zone",
                fee: 0,
                hint: "",
                active: true,
              },
            ])
          }
          className="flex items-center gap-1.5 rounded-full border border-noir/15 px-4 py-2 text-sm transition hover:border-gold dark:border-ivory/20"
        >
          <Plus size={14} aria-hidden />
          Add zone
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={save}
          className="mist flex items-center gap-2 rounded-full bg-noir px-6 py-2.5 text-sm font-semibold text-ivory transition hover:opacity-90 disabled:opacity-50 dark:bg-gold dark:text-noir"
        >
          {pending && <LoaderCircle size={14} className="animate-spin" aria-hidden />}
          Save zones
        </button>
        {saved && (
          <span className="text-[13px] text-emerald-700 dark:text-emerald-400">Saved.</span>
        )}
        {error && <span className="text-[13px] text-burgundy dark:text-rose">{error}</span>}
      </div>
    </div>
  );
}
