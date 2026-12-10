"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/auth";
import {
  moderateReview,
  removePromo,
  saveZones,
  setOrderStatus,
  setProductFlag,
  setProductStock,
  upsertPromo,
  type DeliveryZone,
  type PromoRow,
} from "@/lib/admin-data";
import { orderStatusEmail } from "@/lib/email";
import type { OrderStatus } from "@/lib/types";

async function guard(): Promise<boolean> {
  const gate = await requireAdmin();
  if (!gate.ok) throw new Error("Unauthorized");
  return true;
}

export async function adminSetOrderStatus(
  reference: string,
  status: OrderStatus
): Promise<void> {
  await guard();
  const order = await setOrderStatus(reference, status);
  if (order) void orderStatusEmail(order);
  revalidatePath("/admin/orders");
}

export async function adminToggleProduct(
  slug: string,
  flag: "archived" | "featured",
  value: boolean
): Promise<void> {
  await guard();
  await setProductFlag(slug, flag, value);
  revalidatePath("/admin/products");
}

export async function adminSetStock(
  slug: string,
  size: string,
  stock: number
): Promise<void> {
  await guard();
  if (!Number.isInteger(stock) || stock < 0 || stock > 9999) {
    throw new Error("Stock must be 0–9999");
  }
  await setProductStock(slug, size, stock);
  revalidatePath("/admin/inventory");
}

export async function adminSavePromo(promo: PromoRow): Promise<void> {
  await guard();
  if (!/^[A-Z0-9]{3,32}$/.test(promo.code)) {
    throw new Error("Code must be 3–32 letters/numbers.");
  }
  if (promo.percent < 1 || promo.percent > 90) {
    throw new Error("Percent must be 1–90.");
  }
  await upsertPromo(promo);
  revalidatePath("/admin/promos");
}

export async function adminDeletePromo(code: string): Promise<void> {
  await guard();
  await removePromo(code);
  revalidatePath("/admin/promos");
}

export async function adminModerateReview(
  id: string,
  approved: boolean
): Promise<void> {
  await guard();
  await moderateReview(id, approved);
  revalidatePath("/admin/reviews");
}

export async function adminSaveZones(zones: DeliveryZone[]): Promise<void> {
  await guard();
  for (const z of zones) {
    if (!z.label.trim() || z.fee < 0) throw new Error("Invalid zone data.");
  }
  await saveZones(zones);
  revalidatePath("/admin/delivery");
}
