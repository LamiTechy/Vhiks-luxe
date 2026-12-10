"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { PRODUCTS } from "@/lib/catalog";
import { BUDGETS, MOODS, QUIZ_NOTES, recommend } from "@/lib/quiz";
import type { Budget, Mood, QuizAnswers } from "@/lib/quiz";
import type { Occasion } from "@/lib/types";
import { OCCASION_LABELS } from "@/lib/search";
import { ProductCard } from "@/components/product/ProductCard";

const OCCASIONS = Object.keys(OCCASION_LABELS) as Occasion[];
const STEPS = ["Mood", "Occasion", "Notes", "Budget"];

type Draft = Partial<QuizAnswers>;

function ChoiceCard({
  active,
  onClick,
  title,
  hint,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-card border px-5 py-4 text-left transition ${
        active
          ? "border-gold bg-gold/12 shadow-glow"
          : "border-noir/12 hover:border-gold/55 dark:border-ivory/15"
      }`}
    >
      <span className="block font-display text-lg leading-tight">{title}</span>
      {hint && <span className="mt-1 block text-[12px] opacity-55">{hint}</span>}
    </button>
  );
}

export function QuizView() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Draft>({});
  const [results, setResults] = useState<ReturnType<typeof recommend> | null>(null);

  const canContinue = useMemo(() => {
    if (step === 0) return Boolean(answers.mood);
    if (step === 1) return Boolean(answers.occasion);
    if (step === 3) return Boolean(answers.budget);
    return true;
  }, [step, answers]);

  const finish = () => {
    const full = answers as QuizAnswers;
    setResults(recommend(PRODUCTS, full, 3));
    setStep(4);
  };

  const next = () => {
    if (!canContinue) return;
    if (step === 3) finish();
    else setStep((s) => s + 1);
  };

  const back = () => setStep((s) => Math.max(0, s - 1));

  const restart = () => {
    setAnswers({});
    setResults(null);
    setStep(0);
  };

  const toggleNote = (note: string) => {
    setAnswers((a) => {
      const cur = a.notes ?? [];
      if (cur.includes(note)) return { ...a, notes: cur.filter((n) => n !== note) };
      if (cur.length >= 3) return a;
      return { ...a, notes: [...cur, note] };
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-6 pb-24 pt-8 sm:px-10">
      <p className="label text-[10px] text-gold-deep dark:text-gold">Vhiks Circle</p>
      <h1 className="mt-2.5 font-display text-4xl leading-tight sm:text-5xl">
        Find Your Signature Scent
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

          <div className="relative mt-9 min-h-[19rem]">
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
                    <h2 className="font-display text-2xl">How should it feel?</h2>
                    <p className="mt-1.5 text-sm opacity-60">
                      Pick the mood you want to walk into a room with.
                    </p>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {MOODS.map((m) => (
                        <ChoiceCard
                          key={m.key}
                          active={answers.mood === m.key}
                          onClick={() => setAnswers((a) => ({ ...a, mood: m.key as Mood }))}
                          title={m.label}
                          hint={m.families.join(" · ")}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {step === 1 && (
                  <section>
                    <h2 className="font-display text-2xl">Where are you wearing it?</h2>
                    <p className="mt-1.5 text-sm opacity-60">
                      The occasion narrows the character.
                    </p>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {OCCASIONS.map((o) => (
                        <ChoiceCard
                          key={o}
                          active={answers.occasion === o}
                          onClick={() => setAnswers((a) => ({ ...a, occasion: o }))}
                          title={OCCASION_LABELS[o]}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {step === 2 && (
                  <section>
                    <h2 className="font-display text-2xl">Notes you love</h2>
                    <p className="mt-1.5 text-sm opacity-60">
                      Choose up to three — or skip and let us surprise you.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      {QUIZ_NOTES.map((n) => {
                        const active = answers.notes?.includes(n) ?? false;
                        const full = (answers.notes?.length ?? 0) >= 3 && !active;
                        return (
                          <button
                            key={n}
                            type="button"
                            disabled={full}
                            onClick={() => toggleNote(n)}
                            aria-pressed={active}
                            className={`rounded-full border px-4 py-2.5 text-sm transition disabled:opacity-35 ${
                              active
                                ? "border-gold bg-gold text-noir font-medium"
                                : "border-noir/15 hover:border-gold/60 dark:border-ivory/15"
                            }`}
                          >
                            {n}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-4 text-[12px] opacity-50">
                      {answers.notes?.length ?? 0}/3 selected
                    </p>
                  </section>
                )}

                {step === 3 && (
                  <section>
                    <h2 className="font-display text-2xl">What’s the budget?</h2>
                    <p className="mt-1.5 text-sm opacity-60">
                      We’ll keep the suggestions inside it.
                    </p>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {BUDGETS.map((b) => (
                        <ChoiceCard
                          key={b.key}
                          active={answers.budget === b.key}
                          onClick={() => setAnswers((a) => ({ ...a, budget: b.key as Budget }))}
                          title={b.label}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-9 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={back}
              disabled={step === 0}
              className="flex items-center gap-1.5 rounded-full border border-noir/15 px-5 py-3 text-sm font-medium transition disabled:opacity-30 dark:border-ivory/20"
            >
              <ArrowLeft size={15} aria-hidden />
              Back
            </button>
            <button
              type="button"
              onClick={next}
              disabled={!canContinue}
              className="mist flex items-center gap-2 rounded-full bg-noir px-7 py-3 text-sm font-semibold text-ivory transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-gold dark:text-noir"
            >
              {step === 3 ? "Reveal my scents" : "Continue"}
              <ArrowRight size={15} aria-hidden />
            </button>
          </div>
        </>
      )}

      {step === 4 && results && (
        <motion.section
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8"
        >
          <div className="flex items-center gap-2.5 text-gold-deep dark:text-gold">
            <Sparkles size={16} aria-hidden />
            <span className="label text-[9px]">Matched to your answers</span>
          </div>
          <h2 className="mt-2 font-display text-3xl">Your three</h2>
          <p className="mt-2 text-sm opacity-60">
            {MOODS.find((m) => m.key === answers.mood)?.label} ·{" "}
            {answers.occasion ? OCCASION_LABELS[answers.occasion] : ""} ·{" "}
            {BUDGETS.find((b) => b.key === answers.budget)?.label}
          </p>

          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3">
            {results.map((r) => (
              <div key={r.product.slug}>
                <ProductCard product={r.product} />
                <ul className="mt-3 space-y-1.5">
                  {r.reasons.slice(0, 2).map((reason) => (
                    <li key={reason} className="flex items-start gap-2 text-[12px] leading-snug opacity-70">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" aria-hidden />
                      {reason}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/product/${r.product.slug}`}
                  className="mt-2.5 inline-block text-[13px] text-gold-deep underline-offset-4 hover:underline dark:text-gold"
                >
                  Meet {r.product.name} →
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={restart}
              className="flex items-center gap-2 rounded-full border border-noir/15 px-6 py-3.5 text-sm font-medium transition hover:border-gold dark:border-ivory/20"
            >
              <RotateCcw size={15} aria-hidden />
              Retake the quiz
            </button>
            <Link
              href="/shop"
              className="mist rounded-full bg-noir px-6 py-3.5 text-sm font-semibold text-ivory dark:bg-gold dark:text-noir"
            >
              Browse everything
            </Link>
          </div>
        </motion.section>
      )}
    </div>
  );
}
