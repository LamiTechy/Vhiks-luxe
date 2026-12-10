"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  BarChart3,
  Box,
  Inbox,
  Package,
  Star,
  Tags,
  Truck,
  Users,
} from "lucide-react";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/orders", label: "Orders", icon: Inbox },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Box },
  { href: "/admin/promos", label: "Promos", icon: Tags },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/delivery", label: "Delivery", icon: Truck },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="mt-3 flex flex-wrap gap-1.5 lg:flex-col">
      {LINKS.map((link) => {
        const active =
          link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] transition lg:rounded-card ${
              active
                ? "bg-noir font-medium text-ivory dark:bg-gold dark:text-noir"
                : "hover:bg-noir/5 dark:hover:bg-ivory/10"
            }`}
          >
            <Icon size={15} aria-hidden />
            {link.label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        className="flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] text-burgundy transition hover:bg-burgundy/8 lg:rounded-card dark:text-rose"
      >
        Sign out
      </button>
    </nav>
  );
}
