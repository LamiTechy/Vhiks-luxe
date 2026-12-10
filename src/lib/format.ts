const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export function money(amount: number): string {
  return naira.format(amount).replace("NGN", "₦");
}

export function compactMoney(amount: number): string {
  if (amount >= 1000) return `₦${Math.round(amount / 1000)}k`;
  return money(amount);
}

export function pluralise(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function deliveryEstimate(method: "lagos" | "nationwide" | "pickup"): string {
  switch (method) {
    case "lagos":
      return "Same day in Lagos (order before 2pm)";
    case "nationwide":
      return "2–5 working days, nationwide courier";
    default:
      return "Ready for pickup in 24 hours";
  }
}
