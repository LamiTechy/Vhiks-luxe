"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CircleCheckBig,
  Copy,
  CreditCard,
  LoaderCircle,
  MapPin,
  MessageCircle,
  Store,
  Truck,
  UserRound,
} from "lucide-react";
import {
  BANK_DETAILS,
  DELIVERY_METHODS,
  deliveryFee,
  orderInputSchema,
  type DeliveryMethod,
  type PaymentMethod,
} from "@/lib/checkout";
import {
  PROMOS,
  cartDiscount,
  cartSubtotal,
  resolveProduct,
  useCart,
} from "@/lib/store";
import { money } from "@/lib/format";
import { orderWaMessage, waLink, SITE } from "@/lib/site";
import type { Order } from "@/lib/types";
import { ProductImage } from "@/components/product/ProductImage";

const subscribe = () => () => {};

const STEPS = ["Details", "Delivery", "Payment", "Review"];

interface Details {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  notes: string;
}

const EMPTY_DETAILS: Details = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "Lagos",
  notes: "",
};

const METHOD_ICONS = { lagos: Truck, nationwide: MapPin, pickup: Store } as const;
const PAYMENT_ICONS = {
  paystack: CreditCard,
  transfer: Banknote,
  delivery: Store,
} as const;

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="label text-[9px] opacity-55">{label}</span>
      <div className="mt-1.5">{children}</div>
      {error && <span className="mt-1 block text-[12px] text-burgundy dark:text-rose">{error}</span>}
    </label>
  );
}

const inputCls =
  "w-full rounded-card border border-noir/12 bg-transparent px-4 py-3 text-sm outline-none transition placeholder:text-noir/35 focus:border-gold dark:border-ivory/15 dark:placeholder:text-ivory/35";

interface CheckoutViewProps {
  accountEmail?: string | null;
}

export function CheckoutView({ accountEmail = null }: CheckoutViewProps) {
  const reduce = useReducedMotion();
  const lines = useCart((s) => s.lines);
  const promo = useCart((s) => s.promo);
  const clear = useCart((s) => s.clear);

  // zustand persist — shell until hydrated (server/client markup agree)
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  const [step, setStep] = useState(0);
  const [details, setDetails] = useState<Details>(() => ({
    ...EMPTY_DETAILS,
    email: accountEmail ?? "",
  }));
  const [method, setMethod] = useState<DeliveryMethod>("lagos");
  const [payment, setPayment] = useState<PaymentMethod>("paystack");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);
  const [circleEmail, setCircleEmail] = useState("");
  const [circleDone, setCircleDone] = useState(false);

  const router = useRouter();

  const subtotal = cartSubtotal(lines);
  const discount = cartDiscount(lines, promo);
  const fee = deliveryFee(method, subtotal);
  const total = subtotal - discount + fee;

  const paystackLive = Boolean(process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY);

  const set = (key: keyof Details, value: string) => {
    setDetails((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const validateContact = (): boolean => {
    const next: Record<string, string> = {};
    if (details.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) next.email = "Enter a valid email.";
    if (details.phone.replace(/\D/g, "").length < 7) next.phone = "Enter a reachable phone number.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateAddress = (): boolean => {
    if (method === "pickup") return true;
    const next: Record<string, string> = {};
    if (details.address.trim().length < 5) next.address = "A delivery address is required.";
    if (!details.city.trim()) next.city = "Please enter your city.";
    setErrors((e) => ({ ...e, ...next }));
    return Object.keys(next).length === 0;
  };

  const back = () => {
    setOrderError(null);
    if (step === 0) {
      // first step — leave checkout instead of doing nothing
      if (window.history.length > 1) router.back();
      else void router.push("/shop");
      return;
    }
    setStep((s) => Math.max(0, s - 1));
  };

  const next = () => {
    setOrderError(null);
    if (step === 0 && !validateContact()) return;
    if (step === 1 && !validateAddress()) return;
    if (step === 2 && payment === "delivery" && method !== "lagos") {
      setOrderError("Pay on delivery is only available for Lagos same-day orders.");
      return;
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const copyRef = async () => {
    if (!placed) return;
    try {
      await navigator.clipboard.writeText(placed.reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const finish = (order: Order) => {
    const stored = (() => {
      try {
        return JSON.parse(localStorage.getItem("vhiks-orders") ?? "[]") as {
          reference: string;
          at: string;
        }[];
      } catch {
        return [];
      }
    })();
    if (!stored.some((o) => o.reference === order.reference)) {
      localStorage.setItem(
        "vhiks-orders",
        JSON.stringify([{ reference: order.reference, at: order.createdAt }, ...stored].slice(0, 20))
      );
    }
    clear();
    setPlaced(order);
    setStep(4);
    setBusy(false);
  };

  const verifyPayment = async (reference: string): Promise<Order | null> => {
    const res = await fetch("/api/paystack/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { order: Order };
    return data.order;
  };

  const openPaystack = async (order: Order): Promise<void> => {
    const key = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
    if (!key) {
      // demo mode — verify route confirms without touching Paystack
      const verified = await verifyPayment(order.reference);
      if (verified) finish(verified);
      else setOrderError("Could not confirm the demo payment. Try again.");
      return;
    }
    try {
      await loadPaystackScript();
    } catch {
      setOrderError("Payment widget failed to load. Check your connection and try again.");
      setBusy(false);
      return;
    }
    const Pop = (
      window as unknown as {
        PaystackPop: {
          setup: (opts: Record<string, unknown>) => { openIframe: () => void };
        };
      }
    ).PaystackPop;
    // Inline.js calls `callback` on success and `onClose` when the iframe
    // closes (docs mention onSuccess/onCancel, but the shipped script has
    // neither — pass both shapes so either library version works).
    let settled = false;
    const confirmPayment = async () => {
      if (settled) return;
      settled = true;
      try {
        // verify can lag a beat behind the iframe callback — retry briefly
        for (let attempt = 0; attempt < 4; attempt++) {
          const verified = await verifyPayment(order.reference);
          if (verified) {
            finish(verified);
            return;
          }
          await new Promise((r) => window.setTimeout(r, 1500));
        }
        setOrderError(
          `Payment received but confirmation failed — quote your reference ${order.reference}.`
        );
      } catch {
        setOrderError(
          `Payment received but confirmation failed — quote your reference ${order.reference}.`
        );
      }
      setBusy(false);
    };
    const closedWithoutPaying = () => {
      if (settled) return;
      settled = true;
      setBusy(false);
      setOrderError("Payment window closed — your bag is still here whenever you’re ready.");
    };
    const handler = Pop.setup({
      key,
      email: order.email,
      amount: order.total * 100,
      ref: order.reference,
      currency: "NGN",
      // Paystack validates callbacks with Object.prototype.toString — async
      // functions report "[object AsyncFunction]" and get rejected, so wrap.
      callback: () => void confirmPayment(),
      onSuccess: () => void confirmPayment(),
      onClose: closedWithoutPaying,
      onCancel: closedWithoutPaying,
    });
    handler.openIframe();
  };

  const placeOrder = async () => {
    setOrderError(null);
    const payload = {
      ...details,
      method,
      payment,
      items: lines.map((l) => ({ slug: l.slug, size: l.size, qty: l.qty })),
      promo,
    };
    const check = orderInputSchema.safeParse(payload);
    if (!check.success) {
      const issue = check.error.issues[0];
      setOrderError(issue?.message ?? "Please check your details.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.data),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setOrderError(data.error ?? "Something went wrong placing your order.");
        setBusy(false);
        return;
      }
      if (payment === "paystack") {
        await openPaystack(data.order);
        return;
      }
      // transfer or pay-on-delivery — order already final on our side
      finish(data.order);
    } catch (err) {
      console.error("[checkout] place order failed:", err);
      setOrderError("Network error — check your connection and try again.");
      setBusy(false);
    }
  };

  const joinCircle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(circleEmail)) return;
    try {
      await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: circleEmail }),
      });
      setCircleDone(true);
    } catch {
      /* offline — silently keep the field */
    }
  };

  const waHref = useMemo(() => {
    if (!placed) return waLink("Hello Vhiks Luxe!");
    return waLink(
      orderWaMessage({
        name: placed.name,
        items: placed.items,
        total: placed.total,
      }) + `\n\nReference: ${placed.reference}`
    );
  }, [placed]);

  if (!ready) {
    return (
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-8 sm:px-10">
        <div className="shimmer h-9 w-44 rounded-full" />
        <div className="mt-8 space-y-4">
          <div className="shimmer h-32 rounded-card" />
          <div className="shimmer h-32 rounded-card" />
        </div>
      </div>
    );
  }

  // empty bag guard (before an order is placed)
  if (lines.length === 0 && step < 4) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-5 px-6 py-24 text-center">
        <div>
          <p className="font-display text-2xl">Your bag is empty</p>
          <p className="mt-2 text-sm opacity-60">
            Nothing to check out yet — find a scent that feels like you.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/shop"
            className="mist rounded-full bg-noir px-6 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
          >
            Browse the shop
          </Link>
          <Link
            href="/quiz"
            className="rounded-full border border-noir/15 px-6 py-3.5 text-sm font-medium transition hover:border-gold dark:border-ivory/20"
          >
            Find Your Signature Scent
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-8 sm:px-10">
      <p className="label text-[10px] text-gold-deep dark:text-gold">Secure checkout</p>
      <h1 className="mt-2.5 font-display text-4xl leading-tight sm:text-5xl">
        {step === 4 ? "It’s yours" : "Almost there"}
      </h1>

      {step < 4 && (
        <>
          <div className="mt-7 flex items-center gap-3">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-noir/10 dark:bg-ivory/12">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-soft"
                initial={false}
                animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                transition={{ type: "spring", stiffness: 180, damping: 26 }}
              />
            </div>
            <span className="label shrink-0 text-[9px] opacity-55">
              {step + 1} / {STEPS.length} · {STEPS[step]}
            </span>
          </div>

          <div className="relative mt-9 min-h-[22rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 28 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -28 }}
                transition={{ duration: reduce ? 0.12 : 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                {step === 0 && (
                  <section>
                    <h2 className="font-display text-2xl">Where should we reach you?</h2>
                    <p className="mt-1.5 text-sm opacity-60">
                      We’ll use these for your receipt and delivery updates.
                    </p>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <Field label="Full name" error={errors.name}>
                          <input
                            className={inputCls}
                            value={details.name}
                            onChange={(e) => set("name", e.target.value)}
                            autoComplete="name"
                            placeholder="Ada Obi"
                          />
                        </Field>
                      </div>
                      <Field label="Email" error={errors.email}>
                        <input
                          className={inputCls}
                          type="email"
                          value={details.email}
                          onChange={(e) => set("email", e.target.value)}
                          autoComplete="email"
                          placeholder="ada@example.com"
                        />
                      </Field>
                      <Field label="Phone (WhatsApp preferred)" error={errors.phone}>
                        <input
                          className={inputCls}
                          type="tel"
                          value={details.phone}
                          onChange={(e) => set("phone", e.target.value)}
                          autoComplete="tel"
                          placeholder="+234 801 234 5678"
                        />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="Street address" error={errors.address}>
                          <input
                            className={inputCls}
                            value={details.address}
                            onChange={(e) => set("address", e.target.value)}
                            autoComplete="street-address"
                            placeholder="14 Admiralty Way, Lekki Phase 1"
                          />
                        </Field>
                      </div>
                      <Field label="City" error={errors.city}>
                        <input
                          className={inputCls}
                          value={details.city}
                          onChange={(e) => set("city", e.target.value)}
                          autoComplete="address-level2"
                          placeholder="Lagos"
                        />
                      </Field>
                      <Field label="State">
                        <input
                          className={inputCls}
                          list="ng-states"
                          value={details.state}
                          onChange={(e) => set("state", e.target.value)}
                          autoComplete="address-level1"
                          placeholder="Lagos"
                        />
                        <datalist id="ng-states">
                          {[
                            "Lagos",
                            "Abuja (FCT)",
                            "Rivers",
                            "Oyo",
                            "Kano",
                            "Enugu",
                            "Delta",
                            "Edo",
                            "Kaduna",
                            "Akwa Ibom",
                            "Anambra",
                            "Ogun",
                          ].map((s) => (
                            <option key={s} value={s} />
                          ))}
                        </datalist>
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="Delivery notes (optional)">
                          <input
                            className={inputCls}
                            value={details.notes}
                            onChange={(e) => set("notes", e.target.value)}
                            placeholder="Gate code, best hours to call…"
                          />
                        </Field>
                      </div>
                    </div>
                  </section>
                )}

                {step === 1 && (
                  <section>
                    <h2 className="font-display text-2xl">How should it arrive?</h2>
                    <p className="mt-1.5 text-sm opacity-60">
                      Free delivery on orders over {money(60000)}.
                    </p>
                    <div className="mt-5 grid gap-3">
                      {DELIVERY_METHODS.map((m) => {
                        const Icon = METHOD_ICONS[m.id];
                        const active = method === m.id;
                        const free = subtotal >= 60000 && m.id !== "pickup";
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              setMethod(m.id);
                              setOrderError(null);
                              if (payment === "delivery" && m.id !== "lagos") setPayment("paystack");
                            }}
                            aria-pressed={active}
                            className={`flex items-start gap-4 rounded-card border px-5 py-4 text-left transition ${
                              active
                                ? "border-gold bg-gold/12 shadow-glow"
                                : "border-noir/12 hover:border-gold/55 dark:border-ivory/15"
                            }`}
                          >
                            <Icon size={20} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-baseline justify-between gap-2">
                                <span className="font-display text-lg">{m.label}</span>
                                <span className="text-sm font-semibold tabular-nums">
                                  {m.fee === 0 || free ? "Free" : money(m.fee)}
                                </span>
                              </span>
                              <span className="mt-1 block text-[12px] opacity-55">{m.hint}</span>
                            </span>
                            {active && (
                              <Check size={16} className="mt-1 shrink-0 text-gold" aria-hidden />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {step === 2 && (
                  <section>
                    <h2 className="font-display text-2xl">How would you like to pay?</h2>
                    <p className="mt-1.5 text-sm opacity-60">
                      All payments are processed in naira (₦).
                    </p>
                    <div className="mt-5 grid gap-3">
                      {(
                        [
                          {
                            id: "paystack" as PaymentMethod,
                            title: "Card or bank",
                            hint: paystackLive
                              ? "Paystack — your card details never touch our servers"
                              : "Demo mode — no card will be charged in this build",
                          },
                          {
                            id: "transfer" as PaymentMethod,
                            title: "Bank transfer",
                            hint: `${BANK_DETAILS.bank} · ${BANK_DETAILS.number} · ${BANK_DETAILS.name}`,
                          },
                          ...(method === "lagos"
                            ? [
                                {
                                  id: "delivery" as PaymentMethod,
                                  title: "Pay on delivery",
                                  hint: "Cash when your order arrives in Lagos",
                                },
                              ]
                            : []),
                        ]
                      ).map((p) => {
                        const Icon = PAYMENT_ICONS[p.id];
                        const active = payment === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setPayment(p.id);
                              setOrderError(null);
                            }}
                            aria-pressed={active}
                            className={`flex items-start gap-4 rounded-card border px-5 py-4 text-left transition ${
                              active
                                ? "border-gold bg-gold/12 shadow-glow"
                                : "border-noir/12 hover:border-gold/55 dark:border-ivory/15"
                            }`}
                          >
                            <Icon size={20} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                            <span className="min-w-0 flex-1">
                              <span className="block font-display text-lg">{p.title}</span>
                              <span className="mt-1 block break-words text-[12px] opacity-55">
                                {p.hint}
                              </span>
                            </span>
                            {active && (
                              <Check size={16} className="mt-1 shrink-0 text-gold" aria-hidden />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {payment === "transfer" && (
                      <div className="mt-4 rounded-card border border-gold/35 bg-gold/8 p-5">
                        <p className="label text-[9px] text-gold-deep dark:text-gold">
                          Transfer to
                        </p>
                        <p className="mt-2 font-display text-xl tabular-nums">
                          {BANK_DETAILS.number}
                        </p>
                        <p className="text-sm opacity-70">
                          {BANK_DETAILS.bank} · {BANK_DETAILS.name}
                        </p>
                        <p className="mt-2 text-[12px] opacity-55">{BANK_DETAILS.note}</p>
                      </div>
                    )}
                  </section>
                )}

                {step === 3 && (
                  <section>
                    <h2 className="font-display text-2xl">One last look</h2>

                    <ul className="mt-5 space-y-4">
                      {lines.map((line) => {
                        const product = resolveProduct(line.slug);
                        const key = `${line.slug}::${line.size}`;
                        return (
                          <li key={key} className="flex gap-4">
                            <div className="h-20 w-16 shrink-0 overflow-hidden rounded-card bg-ivory-deep dark:bg-noir-line">
                              {product && <ProductImage product={product} bare />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-display text-lg leading-tight">
                                {line.name}
                              </p>
                              <p className="label mt-1 text-[9px] opacity-50">
                                {line.brand} · {line.size} · ×{line.qty}
                              </p>
                            </div>
                            <span className="text-sm font-semibold tabular-nums">
                              {money(line.price * line.qty)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>

                    <dl className="mt-6 space-y-2 rounded-card border border-noir/8 p-5 text-sm dark:border-ivory/10">
                      <div className="flex justify-between">
                        <dt className="opacity-65">Deliver to</dt>
                        <dd className="text-right">
                          {method === "pickup"
                            ? "Studio pickup · Lekki Phase 1"
                            : `${details.address}, ${details.city}, ${details.state}`}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="opacity-65">Method</dt>
                        <dd>{DELIVERY_METHODS.find((m) => m.id === method)?.label}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="opacity-65">Payment</dt>
                        <dd className="capitalize">
                          {payment === "paystack"
                            ? "Card / bank"
                            : payment === "transfer"
                              ? "Bank transfer"
                              : "Pay on delivery"}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="opacity-65">Receipt to</dt>
                        <dd>{details.email}</dd>
                      </div>
                    </dl>

                    <dl className="mt-4 space-y-1.5 text-sm">
                      <div className="flex justify-between">
                        <dt className="opacity-65">Subtotal</dt>
                        <dd className="tabular-nums">{money(subtotal)}</dd>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-gold-deep dark:text-gold">
                          <dt>Discount ({promo && PROMOS[promo] ? promo : "promo"})</dt>
                          <dd className="tabular-nums">−{money(discount)}</dd>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <dt className="opacity-65">Delivery</dt>
                        <dd className="tabular-nums">{fee === 0 ? "Free" : money(fee)}</dd>
                      </div>
                      <div className="flex justify-between border-t border-noir/8 pt-2 text-base dark:border-ivory/10">
                        <dt className="font-display">Total</dt>
                        <dd className="font-semibold tabular-nums">{money(total)}</dd>
                      </div>
                    </dl>

                    {orderError && (
                      <p
                        role="alert"
                        className="mt-4 rounded-card border border-burgundy/30 bg-burgundy/8 px-4 py-3 text-sm text-burgundy dark:border-rose/30 dark:bg-rose/10 dark:text-rose"
                      >
                        {orderError}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={placeOrder}
                      disabled={busy}
                      className="mist mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-noir px-7 py-4 text-sm font-semibold text-ivory transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gold dark:text-noir"
                    >
                      {busy ? (
                        <>
                          <LoaderCircle size={16} className="animate-spin" aria-hidden />
                          {payment === "paystack" && paystackLive
                            ? "Opening Paystack…"
                            : "Placing your order…"}
                        </>
                      ) : (
                        <>
                          Place order · {money(total)}
                          <ArrowRight size={15} aria-hidden />
                        </>
                      )}
                    </button>
                    <p className="mt-3 text-center text-[12px] opacity-50">
                      By placing this order you agree to our returns policy — unopened bottles,
                      7 days.
                    </p>
                  </section>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-9 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={back}
              disabled={busy}
              className="flex items-center gap-1.5 rounded-full border border-noir/15 px-5 py-3 text-sm font-medium transition disabled:opacity-30 dark:border-ivory/20"
            >
              <ArrowLeft size={15} aria-hidden />
              Back
            </button>
            {step < 3 && (
              <button
                type="button"
                onClick={next}
                className="mist flex items-center gap-2 rounded-full bg-noir px-7 py-3 text-sm font-semibold text-ivory transition hover:opacity-90 dark:bg-gold dark:text-noir"
              >
                Continue
                <ArrowRight size={15} aria-hidden />
              </button>
            )}
          </div>
        </>
      )}

      {step === 4 && placed && (
        <motion.section
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8"
        >
          <div className="flex items-center gap-3 text-gold-deep dark:text-gold">
            <CircleCheckBig size={22} aria-hidden />
            <span className="label text-[9px]">
              {placed.status === "pending" ? "Order received" : "Order confirmed"}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={copyRef}
              className="group flex items-center gap-2 rounded-card border border-noir/12 px-4 py-3 transition hover:border-gold dark:border-ivory/15"
            >
              <span className="font-display text-xl tracking-wider">{placed.reference}</span>
              {copied ? (
                <Check size={14} className="text-gold" aria-hidden />
              ) : (
                <Copy size={14} className="opacity-50" aria-hidden />
              )}
            </button>
            <span className="text-[13px] opacity-55">
              {copied ? "Copied" : "Tap to copy"}
            </span>
          </div>

          <p className="mt-4 max-w-lg text-sm leading-relaxed opacity-70">
            {placed.payment === "transfer" ? (
              <>
                Send <strong>{money(placed.total)}</strong> to {BANK_DETAILS.bank} ·{" "}
                {BANK_DETAILS.number} ({BANK_DETAILS.name}) using{" "}
                <strong>{placed.reference}</strong> as the description — we’ll pack the moment it
                lands.
              </>
            ) : (
              <>
                A receipt is on its way to <strong>{placed.email}</strong>. We’ll WhatsApp you at{" "}
                {placed.phone} when it’s packed.
              </>
            )}
          </p>

          <div className="mt-6 rounded-card border border-noir/8 p-5 dark:border-ivory/10">
            <dl className="space-y-1.5 text-sm">
              {placed.items.map((i) => (
                <div key={`${i.slug}-${i.size}`} className="flex justify-between gap-4">
                  <dt className="opacity-70">
                    {i.name} ({i.size}) × {i.qty}
                  </dt>
                  <dd className="tabular-nums">{money(i.price * i.qty)}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-noir/8 pt-2 text-base dark:border-ivory/10">
                <dt className="font-display">Total paid</dt>
                <dd className="font-semibold tabular-nums">{money(placed.total)}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border border-noir/15 px-6 py-3.5 text-sm font-medium transition hover:border-gold hover:text-gold-deep dark:border-ivory/20 dark:hover:text-gold"
            >
              <MessageCircle size={16} aria-hidden />
              Send on WhatsApp
            </a>
            <Link
              href={`/order/${placed.reference}`}
              className="mist rounded-full bg-noir px-6 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
            >
              View & track order
            </Link>
          </div>

          {accountEmail ? (
            <div className="mt-6 rounded-card border border-noir/8 p-5 dark:border-ivory/10">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold-deep dark:text-gold">
                  <UserRound size={17} aria-hidden />
                </span>
                <div>
                  <p className="font-display text-lg">Tied to your account</p>
                  <p className="text-[13px] opacity-65">
                    Signed in as {accountEmail} — this order shows in your profile.
                  </p>
                </div>
              </div>
              <Link
                href="/profile"
                className="mt-4 inline-block text-sm text-gold-deep underline underline-offset-2 dark:text-gold"
              >
                See all your orders
              </Link>
            </div>
          ) : (
            <CreateAccountCard order={placed} />
          )}

          <div className="mt-10 rounded-card border border-gold/35 bg-gold/8 p-5">
            <p className="font-display text-lg">Join the Vhiks Circle</p>
            <p className="mt-1 text-[13px] opacity-65">
              Early access to drops, restocks and members-only offers.
            </p>
            {circleDone ? (
              <p className="mt-3 flex items-center gap-2 text-sm text-gold-deep dark:text-gold">
                <Check size={15} aria-hidden />
                You’re in — welcome to the Circle.
              </p>
            ) : (
              <form onSubmit={joinCircle} className="mt-3 flex gap-2">
                <input
                  type="email"
                  required
                  value={circleEmail}
                  onChange={(e) => setCircleEmail(e.target.value)}
                  placeholder="your@email.com"
                  aria-label="Email for the Vhiks Circle"
                  className={inputCls}
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full border border-gold/50 px-5 text-sm font-medium text-gold-deep transition hover:bg-gold/10 dark:text-gold"
                >
                  Join
                </button>
              </form>
            )}
          </div>

          <p className="mt-6 text-[13px] opacity-55">
            Need anything?{" "}
            <a
              href={waLink(`Hi ${SITE.name}, question about order ${placed.reference}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold-deep underline underline-offset-2 dark:text-gold"
            >
              WhatsApp us
            </a>{" "}
            — we reply fast.
          </p>
        </motion.section>
      )}
    </div>
  );
}

function CreateAccountCard({ order }: { order: Order }) {
  const router = useRouter();
  const [name, setName] = useState(order.name);
  const [email, setEmail] = useState(order.email);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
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
      const sig = await signIn("credentials", { email, password, redirect: false });
      if (sig?.error) {
        setError("Account created, but sign-in failed — sign in from your profile.");
        setBusy(false);
        return;
      }
      setDone(true);
      router.refresh();
    } catch {
      setError("Network error — check your connection and try again.");
    }
    setBusy(false);
  };

  if (done) {
    return (
      <div className="mt-6 rounded-card border border-noir/8 p-5 dark:border-ivory/10">
        <p className="font-display text-lg">You’re in</p>
        <p className="mt-1 text-[13px] opacity-65">
          This order and every future one now show in your profile — sign in on any device with
          your email and password.
        </p>
        <Link
          href="/profile"
          className="mt-3 inline-block text-sm text-gold-deep underline underline-offset-2 dark:text-gold"
        >
          Open your profile
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-card border border-noir/8 p-5 dark:border-ivory/10">
      <p className="font-display text-lg">Create your account</p>
      <p className="mt-1 text-[13px] opacity-65">
        Track this order, see past orders and check out faster next time — use the email from
        your order.
      </p>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <input
          type="text"
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name"
          aria-label="Full name for your account"
          className={inputCls}
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email for your account"
          className={inputCls}
        />
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (8+ characters)"
          aria-label="Password"
          autoComplete="new-password"
          className={inputCls}
        />
        {error && (
          <p role="alert" className="text-[13px] text-burgundy dark:text-rose">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={busy}
            className="mist rounded-full bg-noir px-6 py-3 text-sm font-semibold text-ivory transition hover:opacity-90 disabled:opacity-50 dark:bg-gold dark:text-noir"
          >
            {busy ? "Creating…" : "Create account"}
          </button>
          <span className="text-[12px] opacity-55">
            Already have one?{" "}
            <Link href="/profile" className="underline underline-offset-2">
              Sign in
            </Link>
          </span>
        </div>
      </form>
    </div>
  );
}

function loadPaystackScript(): Promise<void> {
  if ((window as unknown as { PaystackPop?: unknown }).PaystackPop) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Paystack"));
    document.head.appendChild(script);
  });
}
