import type { Metadata } from "next";
import Link from "next/link";
import { Heart, WifiOff } from "lucide-react";
import { RetryButton } from "@/components/shell/RetryButton";

export const metadata: Metadata = {
  title: "You’re offline",
  description: "The connection dropped — your scent list is still with you.",
  robots: { index: false },
};

export default function OfflinePage() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-noir px-6 text-ivory">
      <div className="grain absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] bg-[radial-gradient(ellipse_at_50%_-10%,rgba(201,169,106,0.22),transparent_65%)]"
        aria-hidden
      />

      <div className="relative flex flex-col items-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 text-gold">
          <WifiOff size={24} aria-hidden />
        </span>

        <p className="label mt-8 text-[10px] text-gold">Connection lost</p>

        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
          You’re offline
        </h1>

        <p className="mt-4 max-w-sm text-[15px] leading-relaxed opacity-70">
          The signal slipped away. Your bag and scent list are saved on this device —
          reconnect and we’ll pick up where you left off.
        </p>

        <div className="mt-9 flex flex-col items-center gap-4">
          <RetryButton />
          <Link
            href="/scent-list"
            className="flex items-center gap-2 text-sm text-gold underline-offset-4 transition hover:underline"
          >
            <Heart size={15} aria-hidden />
            Open My Scent List
          </Link>
        </div>

        <p className="gold-text mt-14 font-display text-lg italic opacity-80">
          Leave a lasting impression.
        </p>
      </div>
    </div>
  );
}
