"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CircleCheckBig,
  Copy,
  Check,
  LoaderCircle,
  MapPin,
  MessageCircle,
  Package,
  Truck,
  Home,
} from "lucide-react";
import type { Order, OrderStatus } from "@/lib/types";
import { money, formatDate } from "@/lib/format";
import { orderWaMessage, waLink } from "@/lib/site";
import { deliveryEstimate } from "@/lib/format";

const STATUS_STEPS: { key: OrderStatus; label: string; icon: typeof Package }[] = [
  { key: "confirmed", label: "Confirmed", icon: CircleCheckBig },
  { key: "packed", label: "Packed", icon: Package },
  { key: "out", label: "Out for delivery", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Home },
];

const STATUS_ORDER: OrderStatus[] = ["pending", "confirmed", "packed", "out", "delivered"];

function stepIndex(status: OrderStatus): number {
  if (status === "cancelled") return -1;
  return STATUS_ORDER.indexOf(status) - 1; // pending → -1 (nothing done yet)
}

function statusCopy(order: Order): string {
  switch (order.status) {
    case "pending":
      return order.payment === "transfer"
        ? "Waiting on your transfer — we pack the moment it lands."
        : "We’re confirming your payment…";
    case "confirmed":
      return "Order confirmed — we’re preparing your scents.";
    case "packed":
      return "Packed and sealed — ready for the courier.";
    case "out":
      return "On its way to you right now.";
    case "delivered":
      return "Delivered. Wear it well — and tell a friend.";
    default:
      return "This order was cancelled. WhatsApp us if that wasn’t you.";
  }
}

export function OrderView({ reference }: { reference: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/orders/${encodeURIComponent(reference)}`)
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          setError("We couldn’t find that order. Check your reference and try again.");
          return;
        }
        const data = (await res.json()) as { order: Order };
        setOrder(data.order);
      })
      .catch(() => {
        if (!cancelled) setError("Network error — check your connection and try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [reference]);

  const copyRef = async () => {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(order.reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  if (error) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-5 px-6 py-24 text-center">
        <p className="text-sm opacity-65">{error}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/track"
            className="mist rounded-full bg-noir px-6 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
          >
            Try another reference
          </Link>
          <a
            href={waLink("Hi Vhiks Luxe, I need help finding my order.")}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-noir/15 px-6 py-3.5 text-sm font-medium transition hover:border-gold dark:border-ivory/20"
          >
            WhatsApp us
          </a>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-24 text-center">
        <LoaderCircle size={22} className="animate-spin text-gold" aria-hidden />
        <p className="text-sm opacity-60">Fetching order {reference}…</p>
      </div>
    );
  }

  const current = stepIndex(order.status);
  const waHref = waLink(
    orderWaMessage({ name: order.name, items: order.items, total: order.total }) +
      `\n\nReference: ${order.reference}`
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-2xl px-6 pb-24 pt-8 sm:px-10"
    >
      <p className="label text-[10px] text-gold-deep dark:text-gold">Order status</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl leading-tight tracking-wider sm:text-5xl">
          {order.reference}
        </h1>
        <button
          type="button"
          onClick={copyRef}
          aria-label="Copy order reference"
          className="rounded-full border border-noir/12 p-2 transition hover:border-gold dark:border-ivory/15"
        >
          {copied ? (
            <Check size={14} className="text-gold" aria-hidden />
          ) : (
            <Copy size={14} className="opacity-60" aria-hidden />
          )}
        </button>
      </div>
      <p className="mt-2 text-sm opacity-60">
        {formatDate(order.createdAt)} · {money(order.total)} ·{" "}
        <span className="capitalize">
          {order.payment === "paystack"
            ? "card / bank"
            : order.payment === "transfer"
              ? "bank transfer"
              : "pay on delivery"}
        </span>
      </p>

      <p className="mt-5 font-display text-2xl">{statusCopy(order)}</p>

      {/* status timeline */}
      {order.status !== "cancelled" && (
        <ol className="mt-8 grid grid-cols-4 gap-2">
          {STATUS_STEPS.map((s, i) => {
            const done = current >= i;
            const activeNow = current === i;
            const Icon = s.icon;
            return (
              <li key={s.key} className="text-center">
                <div
                  className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full border transition ${
                    done
                      ? "border-gold bg-gold/15 text-gold-deep dark:text-gold"
                      : "border-noir/12 text-noir/30 dark:border-ivory/15 dark:text-ivory/30"
                  } ${activeNow ? "shadow-glow" : ""}`}
                >
                  <Icon size={17} aria-hidden />
                </div>
                <span
                  className={`label mt-2 block text-[8px] leading-tight ${
                    done ? "opacity-80" : "opacity-40"
                  }`}
                >
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {order.status === "pending" && order.payment === "transfer" && (
        <div className="mt-6 rounded-card border border-gold/35 bg-gold/8 p-5">
          <p className="label text-[9px] text-gold-deep dark:text-gold">Awaiting transfer</p>
          <p className="mt-2 text-sm leading-relaxed opacity-75">
            GTBank · 0123456789 · Vhiks Luxe Ltd — use{" "}
            <strong>{order.reference}</strong> as the description.
          </p>
        </div>
      )}

      {/* delivery */}
      <div className="mt-8 rounded-card border border-noir/8 p-5 dark:border-ivory/10">
        <div className="flex items-start gap-3">
          <MapPin size={17} className="mt-0.5 shrink-0 text-gold" aria-hidden />
          <div className="min-w-0">
            <p className="text-sm font-medium">
              {order.method === "pickup" ? "Studio pickup" : `${order.city}, ${order.state}`}
            </p>
            {order.method !== "pickup" && (
              <p className="mt-0.5 text-[13px] opacity-60">{order.address}</p>
            )}
            <p className="mt-1 text-[12px] opacity-50">{deliveryEstimate(order.method)}</p>
          </div>
        </div>
      </div>

      {/* items */}
      <ul className="mt-6 space-y-3">
        {order.items.map((i) => (
          <li
            key={`${i.slug}-${i.size}`}
            className="flex items-baseline justify-between gap-4 border-b border-noir/6 pb-3 dark:border-ivory/8"
          >
            <span className="min-w-0">
              <Link
                href={`/product/${i.slug}`}
                className="font-display text-lg hover:text-gold-deep dark:hover:text-gold"
              >
                {i.name}
              </Link>
              <span className="ml-2 text-[12px] opacity-50">
                {i.size} × {i.qty}
              </span>
            </span>
            <span className="shrink-0 text-sm font-semibold tabular-nums">
              {money(i.price * i.qty)}
            </span>
          </li>
        ))}
      </ul>

      <dl className="mt-4 space-y-1.5 text-sm">
        <div className="flex justify-between">
          <dt className="opacity-65">Subtotal</dt>
          <dd className="tabular-nums">{money(order.subtotal)}</dd>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between text-gold-deep dark:text-gold">
            <dt>Discount</dt>
            <dd className="tabular-nums">−{money(order.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="opacity-65">Delivery</dt>
          <dd className="tabular-nums">
            {order.deliveryFee === 0 ? "Free" : money(order.deliveryFee)}
          </dd>
        </div>
        <div className="flex justify-between border-t border-noir/8 pt-2 text-base dark:border-ivory/10">
          <dt className="font-display">Total</dt>
          <dd className="font-semibold tabular-nums">{money(order.total)}</dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-full border border-noir/15 px-6 py-3.5 text-sm font-medium transition hover:border-gold hover:text-gold-deep dark:border-ivory/20 dark:hover:text-gold"
        >
          <MessageCircle size={16} aria-hidden />
          Message us about this order
        </a>
        <Link
          href="/shop"
          className="mist rounded-full bg-noir px-6 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
        >
          Keep browsing
        </Link>
      </div>

      <p className="mt-6 text-[13px] opacity-50">
        A receipt was emailed to {order.email}. Status updates arrive here and by WhatsApp.
      </p>
    </motion.div>
  );
}
