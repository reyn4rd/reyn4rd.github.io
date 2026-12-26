"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { isQuizComplete } from "@/lib/personalization";
import { useQuizStore } from "@/store/quiz-store";

const STEPS = [
  "Lendo suas respostas",
  "Calculando prontidão e IMC de referência",
  "Ajustando volume, intensidade e frequência",
  "Aplicando regressões para restrições",
  "Montando as 4 semanas de treino",
  "Preparando o seu PDF personalizado",
];

export function AnalyzingScreen() {
  const router = useRouter();
  const answers = useQuizStore((state) => state.answers);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!isQuizComplete(answers)) {
      router.replace("/quiz");
      return;
    }

    const timers = STEPS.map((_, stepIndex) =>
      window.setTimeout(() => setIndex(stepIndex + 1), 700 * (stepIndex + 1)),
    );
    const done = window.setTimeout(() => router.replace("/resultado"), 700 * STEPS.length + 500);

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(done);
    };
  }, [answers, router]);

  const progress = Math.min(100, (index / STEPS.length) * 100);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-12">
      <p className="font-heading text-xs tracking-[0.28em] text-gold uppercase">Processando</p>
      <h1 className="mt-3 font-heading text-4xl tracking-wide uppercase">Analisando seus dados</h1>
      <p className="mt-3 text-muted-foreground">
        Estamos cruzando nível, objetivo, restrições e recuperação para montar o protocolo.
      </p>
      <div className="mt-8">
        <Progress value={progress} />
      </div>
      <ul className="mt-8 space-y-3">
        {STEPS.map((label, stepIndex) => {
          const done = index > stepIndex;
          const active = index === stepIndex;
          return (
            <motion.li
              key={label}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: done || active ? 1 : 0.4 }}
              className="flex items-center gap-3 text-sm"
            >
              <span
                className={`flex size-6 items-center justify-center rounded-full border ${
                  done ? "border-gold bg-gold text-primary-foreground" : "border-border"
                }`}
              >
                {done ? <Check className="size-3.5" /> : stepIndex + 1}
              </span>
              <span className={active ? "text-gold" : "text-foreground"}>{label}</span>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
