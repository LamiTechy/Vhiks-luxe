import type { Occasion, Product, ScentFamily } from "./types";
import { BUDGET_CAP } from "./catalog";

export type Mood =
  | "fresh"
  | "woody"
  | "sweet"
  | "bold"
  | "floral"
  | "aquatic";

export type Budget = "low" | "mid" | "high" | "any";

export interface QuizAnswers {
  mood: Mood;
  occasion: Occasion;
  notes: string[];
  budget: Budget;
}

export interface QuizResult {
  product: Product;
  score: number;
  reasons: string[];
}

export const MOODS: { key: Mood; label: string; families: ScentFamily[] }[] = [
  { key: "fresh", label: "Fresh & clean", families: ["fresh"] },
  { key: "woody", label: "Warm & woody", families: ["woody", "oriental"] },
  { key: "sweet", label: "Sweet & gourmand", families: ["gourmand"] },
  { key: "bold", label: "Bold & smoky", families: ["oud", "oriental"] },
  { key: "floral", label: "Soft & floral", families: ["floral"] },
  { key: "aquatic", label: "Airy & aquatic", families: ["aquatic", "fresh"] },
];

export const BUDGETS: { key: Budget; label: string; test?: (price: number) => boolean }[] = [
  { key: "low", label: `Under ₦${BUDGET_CAP.toLocaleString("en-NG")}`, test: (p) => p < BUDGET_CAP },
  { key: "mid", label: "₦30k – ₦60k", test: (p) => p >= BUDGET_CAP && p <= 60000 },
  { key: "high", label: "Above ₦60k", test: (p) => p > 60000 },
  { key: "any", label: "No budget limit" },
];

export const QUIZ_NOTES = [
  "Rose",
  "Oud",
  "Vanilla",
  "Bergamot",
  "Musk",
  "Amber",
  "Cedar",
  "Jasmine",
  "Sandalwood",
  "Citrus",
  "Patchouli",
  "Leather",
  "Saffron",
  "Fig",
  "Coffee",
];

function lowestPrice(p: Product): number {
  return p.sizes.reduce((min, s) => Math.min(min, s.price), Infinity);
}

function budgetOf(budget: Budget, price: number): boolean {
  const band = BUDGETS.find((b) => b.key === budget);
  return band?.test ? band.test(price) : true;
}

/**
 * Scores every product against the answers. Soft penalties (rather than hard
 * filters) so we always return three suggestions, even in tight budgets.
 */
export function recommend(products: Product[], answers: QuizAnswers, take = 3): QuizResult[] {
  const mood = MOODS.find((m) => m.key === answers.mood);
  const results: QuizResult[] = [];

  for (const p of products) {
    let score = 0;
    const reasons: string[] = [];
    const price = lowestPrice(p);

    if (mood && mood.families.includes(p.family)) {
      score += 3;
      reasons.push(`Built around the ${mood.label.toLowerCase()} profile you picked`);
    }

    if (p.occasions.includes(answers.occasion)) {
      score += 2;
      reasons.push(`Made for ${answers.occasion === "daily" ? "everyday wear" : answers.occasion} moments`);
    }

    const allNotes = [...p.notes.top, ...p.notes.heart, ...p.notes.base];
    let noteHits = 0;
    for (const want of answers.notes) {
      if (allNotes.some((n) => n.toLowerCase().includes(want.toLowerCase()))) {
        noteHits++;
      }
    }
    score += noteHits * 2;
    if (noteHits > 0) {
      const hits = answers.notes.filter((w) =>
        allNotes.some((n) => n.toLowerCase().includes(w.toLowerCase()))
      );
      reasons.push(`Carries ${hits.slice(0, 2).join(" and ")} — notes you leaned into`);
    }

    if (budgetOf(answers.budget, price)) {
      score += 2;
      if (answers.budget !== "any") {
        reasons.push("Sits inside your budget");
      }
    } else {
      score -= 3;
    }

    // gentle quality tiebreakers
    score += p.rating >= 4.7 ? 1 : 0;
    if (p.featured) score += 0.5;

    if (score > 0) {
      results.push({ product: p, score, reasons });
    }
  }

  results.sort((a, b) => b.score - a.score || b.product.rating - a.product.rating);
  const top = results.slice(0, take);
  if (top.length < take) {
    // backfill with the best-rated products so the quiz never dead-ends
    const used = new Set(top.map((r) => r.product.slug));
    const backfill = [...products]
      .filter((p) => !used.has(p.slug))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, take - top.length)
      .map((p) => ({
        product: p,
        score: 0,
        reasons: ["A house favourite, close to your answers"],
      }));
    top.push(...backfill);
  }
  return top;
}
