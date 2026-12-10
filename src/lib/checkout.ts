import { z } from "zod";
import { FREE_DELIVERY_THRESHOLD } from "./promos";

export type DeliveryMethod = "lagos" | "nationwide" | "pickup";
export type PaymentMethod = "paystack" | "transfer" | "delivery";

export const DELIVERY_METHODS: {
  id: DeliveryMethod;
  label: string;
  fee: number;
  hint: string;
}[] = [
  {
    id: "lagos",
    label: "Lagos same-day",
    fee: 3000,
    hint: "Order before 2pm — arrives today",
  },
  {
    id: "nationwide",
    label: "Nationwide courier",
    fee: 4500,
    hint: "2–5 working days, tracked to your door",
  },
  {
    id: "pickup",
    label: "Studio pickup",
    fee: 0,
    hint: "14 Admiralty Way, Lekki Phase 1 · ready in 24h",
  },
];

export function deliveryFee(method: DeliveryMethod, subtotal: number): number {
  if (method === "pickup") return 0;
  if (subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return DELIVERY_METHODS.find((m) => m.id === method)?.fee ?? 0;
}

export const BANK_DETAILS = {
  name: "Vhiks Luxe Ltd",
  bank: "GTBank",
  number: "0123456789",
  note: "Use your full name as the transfer description.",
} as const;

export const orderInputSchema = z
  .object({
    name: z.string().min(2, "Please enter your full name.").max(80),
    email: z.email("Enter a valid email address."),
    phone: z
      .string()
      .min(7, "Enter a reachable phone number.")
      .max(20)
      .regex(/^[+\d\s()-]+$/, "Phone can only contain digits, spaces and + ( ) -"),
    address: z.string().max(200).default(""),
    city: z.string().max(60).default(""),
    state: z.string().max(60).default(""),
    notes: z.string().max(300).default(""),
    method: z.enum(["lagos", "nationwide", "pickup"]),
    payment: z.enum(["paystack", "transfer", "delivery"]),
    items: z
      .array(
        z.object({
          slug: z.string().min(1),
          size: z.string().min(1),
          qty: z.number().int().min(1).max(10),
        })
      )
      .min(1, "Your bag is empty.")
      .max(30),
    promo: z.string().nullable().default(null),
  })
  .superRefine((v, ctx) => {
    if (v.method !== "pickup") {
      if (v.address.trim().length < 5) {
        ctx.addIssue({
          code: "custom",
          path: ["address"],
          message: "A delivery address is required.",
        });
      }
      if (!v.city.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["city"],
          message: "Please enter your city.",
        });
      }
    }
    if (v.payment === "delivery" && v.method !== "lagos") {
      ctx.addIssue({
        code: "custom",
        path: ["payment"],
        message: "Pay on delivery is only available for Lagos same-day orders.",
      });
    }
  });

export type OrderInput = z.infer<typeof orderInputSchema>;
