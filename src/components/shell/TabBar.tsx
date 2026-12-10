"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, ShoppingBag, Store, UserRound } from "lucide-react";
import { cartCount, useCart } from "@/lib/store";

const tabs = [
  { href: "/", label: "Home", icon: Home },
  { href: "/shop", label: "Shop", icon: Store },
  { href: "/scent-list", label: "Scents", icon: Heart },
  { href: "__bag", label: "Bag", icon: ShoppingBag },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function TabBar() {
  const pathname = usePathname();
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const count = cartCount(lines);

  if (pathname?.startsWith("/checkout") || pathname?.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),10px)]"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between rounded-full border border-gold/30 bg-ivory px-2 py-1.5 shadow-lift dark:bg-noir">
        {tabs.map((tab) => {
          const active =
            tab.href === "__bag" ? false : pathname === tab.href || (tab.href !== "/" && pathname?.startsWith(tab.href));
          const Icon = tab.icon;
          const content = (
            <>
              <span className="relative">
                <Icon
                  size={19}
                  strokeWidth={active ? 2 : 1.6}
                  className={active ? "text-gold" : "opacity-60"}
                  aria-hidden
                />
                {tab.href === "__bag" && count > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-semibold text-ivory">
                    {count}
                  </span>
                )}
              </span>
              <span
                className={`mt-1 whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.16em] ${active ? "text-gold" : "opacity-55"}`}
              >
                {tab.label}
              </span>
            </>
          );

          if (tab.href === "__bag") {
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setOpen(true)}
                aria-label={`Bag, ${count} items`}
                className="flex w-full flex-col items-center rounded-full py-1.5"
              >
                {content}
              </button>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className="flex w-full flex-col items-center rounded-full py-1.5"
            >
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
