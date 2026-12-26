"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  ACTIVITY_OPTIONS,
  AGE_OPTIONS,
  BAR_OPTIONS,
  EXPERIENCE_OPTIONS,
  FREQUENCY_OPTIONS,
  GOAL_OPTIONS,
  INTENSITY_OPTIONS,
  PUSHUP_OPTIONS,
  QUESTIONS,
  RESTRICTION_OPTIONS,
  SEX_OPTIONS,
  SLEEP_OPTIONS,
  SQUAT_OPTIONS,
  TIME_OPTIONS,
  TOTAL_QUESTIONS,
  type Option,
} from "@/lib/questions";
import { isQuizComplete } from "@/lib/personalization";
import type { Restriction } from "@/lib/types";
import { useQuizStore } from "@/store/quiz-store";
import { cn } from "@/lib/utils";

function OptionButton({
  selected,
  label,
  hint,
  onClick,
}: {
  selected: boolean;
  label: string;
  hint?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-xl border px-4 py-3 text-left transition",
        selected
          ? "border-gold bg-gold/15 text-foreground"
          : "border-border bg-card/70 text-foreground hover:border-gold/50",
      )}
    >
      <span className="block font-medium">{label}</span>
      {hint ? <span className="mt-1 block text-sm text-muted-foreground">{hint}</span> : null}
    </button>
  );
}

function SingleOptions<T extends string | number>({
  options,
  value,
  onSelect,
}: {
  options: Option<T>[];
  value: T | undefined;
  onSelect: (value: T) => void;
}) {
  return (
    <div className="grid gap-2">
      {options.map((option) => (
        <OptionButton
          key={String(option.value)}
          selected={value === option.value}
          label={option.label}
          hint={option.hint}
          onClick={() => onSelect(option.value)}
        />
      ))}
    </div>
  );
}

export function QuizFlow() {
  const router = useRouter();
  const { step, answers, setAnswer, toggleRestriction, nextStep, prevStep } = useQuizStore();
  const [error, setError] = useState<string | null>(null);
  const question = QUESTIONS[step];
  const progress = ((step + 1) / TOTAL_QUESTIONS) * 100;

  const canContinue = useMemo(() => {
    switch (question.id) {
      case "name":
        return (answers.name ?? "").trim().length >= 2;
      case "metrics":
        return (
          typeof answers.weightKg === "number" &&
          answers.weightKg >= 35 &&
          answers.weightKg <= 250 &&
          typeof answers.heightCm === "number" &&
          answers.heightCm >= 120 &&
          answers.heightCm <= 230
        );
      case "restrictions":
        return Array.isArray(answers.restrictions);
      default:
        return answers[question.id as keyof typeof answers] !== undefined;
    }
  }, [answers, question.id]);

  function goNext() {
    if (!canContinue) {
      if (question.id === "name") {
        setError("Digite um nome com pelo menos 2 letras.");
      } else if (question.id === "metrics") {
        setError("Informe peso entre 35 e 250 kg e altura entre 120 e 230 cm.");
      } else {
        setError("Escolha uma opção para continuar.");
      }
      return;
    }
    setError(null);
    if (step === TOTAL_QUESTIONS - 1) {
      if (!isQuizComplete(answers)) {
        setError("Ainda faltam respostas. Revise o diagnóstico.");
        return;
      }
      router.push("/analisando");
      return;
    }
    nextStep();
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-6">
      <div className="mb-6 space-y-2">
        <div className="flex items-center justify-between text-xs tracking-widest text-muted-foreground uppercase">
          <span>
            Pergunta {step + 1} de {TOTAL_QUESTIONS}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="w-full" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.22 }}
          className="flex flex-1 flex-col"
        >
          <h1 className="font-heading text-3xl leading-tight tracking-wide uppercase">
            {question.title}
          </h1>
          {question.subtitle ? (
            <p className="mt-2 text-sm text-muted-foreground">{question.subtitle}</p>
          ) : null}

          <div className="mt-6 flex-1">
            {question.id === "name" && (
              <div className="space-y-2">
                <Label htmlFor="name">Seu nome</Label>
                <Input
                  id="name"
                  value={answers.name ?? ""}
                  onChange={(event) => setAnswer("name", event.target.value)}
                  placeholder="Ex.: Rafael"
                  className="h-12 text-base"
                  autoComplete="given-name"
                />
              </div>
            )}

            {question.id === "sex" && (
              <SingleOptions
                options={SEX_OPTIONS}
                value={answers.sex}
                onSelect={(value) => setAnswer("sex", value)}
              />
            )}
            {question.id === "ageBand" && (
              <SingleOptions
                options={AGE_OPTIONS}
                value={answers.ageBand}
                onSelect={(value) => setAnswer("ageBand", value)}
              />
            )}
            {question.id === "metrics" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="weight">Peso (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    inputMode="decimal"
                    min={35}
                    max={250}
                    value={answers.weightKg ?? ""}
                    onChange={(event) => setAnswer("weightKg", Number(event.target.value))}
                    className="h-12 text-base"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="height">Altura (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    inputMode="numeric"
                    min={120}
                    max={230}
                    value={answers.heightCm ?? ""}
                    onChange={(event) => setAnswer("heightCm", Number(event.target.value))}
                    className="h-12 text-base"
                  />
                </div>
              </div>
            )}
            {question.id === "goal" && (
              <SingleOptions
                options={GOAL_OPTIONS}
                value={answers.goal}
                onSelect={(value) => setAnswer("goal", value)}
              />
            )}
            {question.id === "pushupLevel" && (
              <SingleOptions
                options={PUSHUP_OPTIONS}
                value={answers.pushupLevel}
                onSelect={(value) => setAnswer("pushupLevel", value)}
              />
            )}
            {question.id === "squatLevel" && (
              <SingleOptions
                options={SQUAT_OPTIONS}
                value={answers.squatLevel}
                onSelect={(value) => setAnswer("squatLevel", value)}
              />
            )}
            {question.id === "experience" && (
              <SingleOptions
                options={EXPERIENCE_OPTIONS}
                value={answers.experience}
                onSelect={(value) => setAnswer("experience", value)}
              />
            )}
            {question.id === "frequency" && (
              <SingleOptions
                options={FREQUENCY_OPTIONS}
                value={answers.frequency}
                onSelect={(value) => setAnswer("frequency", value)}
              />
            )}
            {question.id === "sessionMinutes" && (
              <SingleOptions
                options={TIME_OPTIONS}
                value={answers.sessionMinutes}
                onSelect={(value) => setAnswer("sessionMinutes", value)}
              />
            )}
            {question.id === "restrictions" && (
              <div className="grid gap-2">
                {RESTRICTION_OPTIONS.map((option) => {
                  const selected =
                    option.value === "nenhuma"
                      ? (answers.restrictions ?? []).length === 0
                      : (answers.restrictions ?? []).includes(option.value as Restriction);
                  return (
                    <OptionButton
                      key={option.value}
                      selected={selected}
                      label={option.label}
                      onClick={() => toggleRestriction(option.value)}
                    />
                  );
                })}
              </div>
            )}
            {question.id === "intensity" && (
              <SingleOptions
                options={INTENSITY_OPTIONS}
                value={answers.intensity}
                onSelect={(value) => setAnswer("intensity", value)}
              />
            )}
            {question.id === "barAccess" && (
              <SingleOptions
                options={BAR_OPTIONS}
                value={answers.barAccess}
                onSelect={(value) => setAnswer("barAccess", value)}
              />
            )}
            {question.id === "sleep" && (
              <SingleOptions
                options={SLEEP_OPTIONS}
                value={answers.sleep}
                onSelect={(value) => setAnswer("sleep", value)}
              />
            )}
            {question.id === "activity" && (
              <SingleOptions
                options={ACTIVITY_OPTIONS}
                value={answers.activity}
                onSelect={(value) => setAnswer("activity", value)}
              />
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}

      <div className="mt-6 flex gap-3">
        <Button
          type="button"
          variant="outline"
          className="h-12 flex-1"
          onClick={prevStep}
          disabled={step === 0}
        >
          <ArrowLeft className="size-4" />
          Voltar
        </Button>
        <Button type="button" className="h-12 flex-1 font-heading tracking-wide uppercase" onClick={goNext}>
          {step === TOTAL_QUESTIONS - 1 ? "Ver diagnóstico" : "Continuar"}
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
