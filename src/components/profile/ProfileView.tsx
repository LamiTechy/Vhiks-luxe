"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import {
  ChevronRight,
  Heart,
  HelpCircle,
  LoaderCircle,
  LogOut,
  MessageCircle,
  PackageCheck,
  Sparkles,
  Truck,
  UserRound,
} from "lucide-react";
import { cartCount, useCart, useFavourites } from "@/lib/store";
import { formatDate, money } from "@/lib/format";
import type { Order } from "@/lib/types";

interface StoredOrder {
  reference: string;
  at: string;
}

export interface ProfileUser {
  name: string;
  email: string;
}

interface ProfileViewProps {
  user: ProfileUser | null;
  orders: Order[];
}

const EMPTY: StoredOrder[] = [];

const links = [
  { href: "/track", label: "Track an order", hint: "Look up a VK reference", icon: Truck },
  { href: "/scent-list", label: "My scent list", hint: "Fragrances you've saved", icon: Heart },
  { href: "/quiz", label: "Scent quiz", hint: "Find your next bottle", icon: Sparkles },
  { href: "/delivery", label: "Delivery & returns", hint: "Windows, fees, pickup", icon: PackageCheck },
  { href: "/faq", label: "FAQ", hint: "Quick answers", icon: HelpCircle },
  { href: "/contact", label: "Contact us", hint: "WhatsApp, phone, email", icon: MessageCircle },
];

const inputCls =
  "w-full rounded-card border border-noir/12 bg-transparent px-4 py-3 text-sm outline-none transition placeholder:text-noir/35 focus:border-gold dark:border-ivory/15 dark:placeholder:text-ivory/35";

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

function AuthCard() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "up") {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => null)) as { error?: string } | null;
          setError(data?.error ?? "Could not create the account — try again.");
          setBusy(false);
          return;
        }
      }
      const sig = await signIn("credentials", { email, password, redirect: false });
      if (sig?.error) {
        setError(
          mode === "up"
            ? "Account created, but sign-in failed — try signing in."
            : "Those details didn't match an account."
        );
        setBusy(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Network error — check your connection and try again.");
    }
    setBusy(false);
  };

  return (
    <section className="mt-8 rounded-card border border-noir/8 p-6 dark:border-ivory/10">
      <p className="font-display text-xl">
        {mode === "in" ? "Welcome back" : "Create your account"}
      </p>
      <p className="mt-1 text-[13px] opacity-65">
        {mode === "in"
          ? "Sign in to see every order tied to your email, on any device."
          : "Order with your email and it shows here — track, reorder and more."}
      </p>
      <form onSubmit={submit} className="mt-4 space-y-3">
        {mode === "up" && (
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            aria-label="Full name"
            className={inputCls}
          />
        )}
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email"
          autoComplete="username"
          className={inputCls}
        />
        <input
          type="password"
          required
          minLength={mode === "up" ? 8 : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={mode === "up" ? "Password (8+ characters)" : "Password"}
          aria-label="Password"
          autoComplete={mode === "up" ? "new-password" : "current-password"}
          className={inputCls}
        />
        {error && (
          <p role="alert" className="text-[13px] text-burgundy dark:text-rose">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="submit"
            disabled={busy}
            className="mist rounded-full bg-noir px-6 py-3 text-sm font-semibold text-ivory transition hover:opacity-90 disabled:opacity-50 dark:bg-gold dark:text-noir"
          >
            {busy && <LoaderCircle size={15} className="mr-1.5 inline animate-spin" aria-hidden />}
            {busy ? "Just a moment…" : mode === "in" ? "Sign in" : "Create account"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode(mode === "in" ? "up" : "in");
              setError(null);
            }}
            className="text-[13px] opacity-65 underline underline-offset-2 transition hover:opacity-100"
          >
            {mode === "in" ? "New here? Create an account" : "Have an account? Sign in"}
          </button>
        </div>
      </form>
    </section>
  );
}

export function ProfileView({ user, orders }: ProfileViewProps) {
  const lines = useCart((s) => s.lines);
  const savedCount = useFavourites((s) => s.slugs.length);
  const bagCount = cartCount(lines);
  const recent = useSyncExternalStore(subscribe, readRecent, () => EMPTY);

  const orderCount = user ? orders.length : recent.length;

  return (
    <div className="px-6 pb-24 pt-8 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <p className="label text-[10px] text-gold-deep dark:text-gold">Profile</p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
          Your corner of<span className="gold-text italic"> Vhiks.</span>
        </h1>

        {user ? (
          <div className="mt-6 rounded-card border border-noir/8 bg-ivory-deep/60 p-6 dark:border-ivory/10 dark:bg-noir-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold-deep dark:text-gold">
                  <UserRound size={19} aria-hidden />
                </span>
                <div>
                  <p className="font-medium">{user.name || "Your account"}</p>
                  <p className="text-sm opacity-65">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signOut({ callbackUrl: "/" })}
                className="flex items-center gap-1.5 rounded-full border border-noir/15 px-4 py-2 text-[13px] font-medium transition hover:border-gold dark:border-ivory/20"
              >
                <LogOut size={14} aria-hidden />
                Sign out
              </button>
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-noir/8 pt-5 dark:border-ivory/10">
              <div>
                <dt className="label text-[9px] opacity-55">Saved</dt>
                <dd className="mt-1 font-display text-2xl">{savedCount}</dd>
              </div>
              <div>
                <dt className="label text-[9px] opacity-55">In bag</dt>
                <dd className="mt-1 font-display text-2xl">{bagCount}</dd>
              </div>
              <div>
                <dt className="label text-[9px] opacity-55">Orders</dt>
                <dd className="mt-1 font-display text-2xl">{orderCount}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <div className="mt-6 rounded-card border border-noir/8 bg-ivory-deep/60 p-6 dark:border-ivory/10 dark:bg-noir-soft">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold-deep dark:text-gold">
                <UserRound size={19} aria-hidden />
              </span>
              <div>
                <p className="font-medium">Shopping as a guest</p>
                <p className="text-sm opacity-65">Bag, favourites and orders stay on this device.</p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-noir/8 pt-5 dark:border-ivory/10">
              <div>
                <dt className="label text-[9px] opacity-55">Saved</dt>
                <dd className="mt-1 font-display text-2xl">{savedCount}</dd>
              </div>
              <div>
                <dt className="label text-[9px] opacity-55">In bag</dt>
                <dd className="mt-1 font-display text-2xl">{bagCount}</dd>
              </div>
              <div>
                <dt className="label text-[9px] opacity-55">Orders</dt>
                <dd className="mt-1 font-display text-2xl">{orderCount}</dd>
              </div>
            </dl>
          </div>
        )}

        {user && orders.length === 0 && (
          <p className="mt-6 text-sm opacity-60">
            No orders yet — order with <strong>{user.email}</strong> and they’ll show up here.
          </p>
        )}

        {user && orders.length > 0 && (
          <section className="mt-8">
            <p className="label text-[9px] opacity-55">Your orders</p>
            <ul className="mt-4 divide-y divide-noir/8 overflow-hidden rounded-card border border-noir/8 dark:divide-ivory/10 dark:border-ivory/10">
              {orders.map((o) => (
                <li key={o.reference}>
                  <Link
                    href={`/order/${o.reference}`}
                    className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-ivory-deep/60 dark:hover:bg-noir-soft"
                  >
                    <span>
                      <span className="block text-sm font-medium tracking-wide">
                        {o.reference}
                      </span>
                      <span className="mt-0.5 block text-[13px] opacity-55">
                        {formatDate(o.createdAt)}
                      </span>
                    </span>
                    <span className="flex items-center gap-3 text-[13px]">
                      <span className="capitalize opacity-65">{o.status}</span>
                      <span className="tabular-nums font-medium">{money(o.total)}</span>
                      <ChevronRight size={14} className="opacity-40" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!user && recent.length > 0 && (
          <section className="mt-8">
            <p className="label text-[9px] opacity-55">Recent orders</p>
            <ul className="mt-4 divide-y divide-noir/8 overflow-hidden rounded-card border border-noir/8 dark:divide-ivory/10 dark:border-ivory/10">
              {recent.slice(0, 5).map((o) => (
                <li key={o.reference}>
                  <Link
                    href={`/order/${o.reference}`}
                    className="flex items-center justify-between px-5 py-4 transition hover:bg-ivory-deep/60 dark:hover:bg-noir-soft"
                  >
                    <span className="text-sm font-medium tracking-wide">{o.reference}</span>
                    <span className="flex items-center gap-2 text-[13px] opacity-55">
                      {formatDate(o.at)}
                      <ChevronRight size={14} aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {!user && <AuthCard />}

        <section className="mt-8">
          <p className="label text-[9px] opacity-55">Quick links</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {links.map((l) => {
              const Icon = l.icon;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className="group flex items-center gap-3 rounded-card border border-noir/8 px-5 py-4 transition hover:border-gold/50 dark:border-ivory/10"
                >
                  <span className="text-gold-deep dark:text-gold">
                    <Icon size={18} aria-hidden />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{l.label}</span>
                    <span className="block text-[13px] opacity-55">{l.hint}</span>
                  </span>
                  <ChevronRight
                    size={15}
                    className="opacity-30 transition group-hover:translate-x-0.5 group-hover:opacity-70"
                    aria-hidden
                  />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
