import type { Metadata } from "next";
import { listZones } from "@/lib/admin-data";
import { ZoneEditor } from "./ZoneEditor";

export const metadata: Metadata = { title: "Delivery" };
export const instant = false;

export default async function AdminDeliveryPage() {
  const zones = await listZones();

  return (
    <div>
      <h1 className="font-display text-3xl">Delivery zones & fees</h1>
      <p className="mt-1 text-sm opacity-60">
        Fees shown at checkout step 2. Orders over â‚¦60,000 always ship free (except pickup).
      </p>
      <div className="mt-6">
        <ZoneEditor initial={zones} />
      </div>
      <div className="mt-8 rounded-card border border-noir/8 p-5 text-sm opacity-70 dark:border-ivory/10">
        <p className="font-medium">Free-delivery threshold</p>
        <p className="mt-1">
          â‚¦60,000 â€” defined once in <code className="text-[12px]">src/lib/promos.ts</code>{" "}
          and shared by the cart sheet, checkout and order emails.
        </p>
      </div>
    </div>
  );
}
