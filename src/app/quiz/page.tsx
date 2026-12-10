import type { Metadata } from "next";
import { QuizView } from "@/components/quiz/QuizView";

export const metadata: Metadata = {
  title: "Find Your Signature Scent",
  description:
    "Four quick questions — mood, occasion, notes, budget — and we’ll match you with three Vhiks Luxe fragrances that fit.",
};

export default function QuizPage() {
  return <QuizView />;
}
