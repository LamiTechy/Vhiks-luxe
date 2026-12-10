"use client";

export function RetryButton() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="mist rounded-full bg-noir px-7 py-3.5 text-sm font-semibold tracking-wide text-ivory transition hover:opacity-90 dark:bg-gold dark:text-noir"
    >
      Try again
    </button>
  );
}
