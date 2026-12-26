"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ACTIVITY_LABEL,
  AGE_LABEL,
  BAR_LABEL,
  EXPERIENCE_LABEL,
  PUSHUP_LABEL,
  RESTRICTION_LABEL,
  SLEEP_LABEL,
  SQUAT_LABEL,
} from "@/lib/labels";
import { buildPlan, isQuizComplete, labelGoal, labelIntensity } from "@/lib/personalization";
import { downloadPlanPdf } from "@/lib/pdf";
import { useQuizStore } from "@/store/quiz-store";

export function ResultScreen() {
  const router = useRouter();
  const answers = useQuizStore((state) => state.answers);
  const pdfDownloaded = useQuizStore((state) => state.pdfDownloaded);
  const markPdfDownloaded = useQuizStore((state) => state.markPdfDownloaded);
  const reset = useQuizStore((state) => state.reset);
  const [downloadError, setDownloadError] = useState(false);
  const autoDownloadStarted = useRef(false);

  const plan = useMemo(() => {
    if (!isQuizComplete(answers)) return null;
    return buildPlan(answers);
  }, [answers]);

  useEffect(() => {
    if (!plan) {
      router.replace("/quiz");
    }
  }, [plan, router]);

  useEffect(() => {
    if (!plan || pdfDownloaded || autoDownloadStarted.current) return;
    autoDownloadStarted.current = true;
    try {
      downloadPlanPdf(plan);
      markPdfDownloaded();
    } catch {
      queueMicrotask(() => setDownloadError(true));
    }
  }, [plan, pdfDownloaded, markPdfDownloaded]);

  const status = downloadError ? "erro" : pdfDownloaded ? "pronto" : "gerando";

  if (!plan) return null;

  const { diagnosis } = plan;
  const restrictions =
    plan.answers.restrictions.length === 0
      ? "Nenhuma"
      : plan.answers.restrictions.map((item) => RESTRICTION_LABEL[item]).join(", ");

  function handleDownload() {
    if (!plan) return;
    try {
      downloadPlanPdf(plan);
      markPdfDownloaded();
      setDownloadError(false);
    } catch {
      setDownloadError(true);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8">
      <div>
        <p className="font-heading text-xs tracking-[0.28em] text-gold uppercase">Diagnóstico pronto</p>
        <h1 className="mt-2 font-heading text-4xl tracking-wide uppercase">
          {plan.answers.name.trim()}, seu protocolo está pronto.
        </h1>
        <p className="mt-3 text-muted-foreground">{diagnosis.summary}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-gold">Nível</CardTitle>
          </CardHeader>
          <CardContent className="font-heading text-2xl uppercase">{diagnosis.levelLabel}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-gold">Prontidão</CardTitle>
          </CardHeader>
          <CardContent className="font-heading text-2xl">{diagnosis.readinessScore}/100</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-gold">Frequência</CardTitle>
          </CardHeader>
          <CardContent className="font-heading text-2xl">{diagnosis.resolvedFrequency}x / semana</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading tracking-wide uppercase">Resumo do diagnóstico</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          <p>Objetivo: {labelGoal(plan.answers.goal)}</p>
          <p>Intensidade efetiva: {labelIntensity(diagnosis.resolvedIntensity)}</p>
          <p>Idade: {AGE_LABEL[plan.answers.ageBand]}</p>
          <p>IMC de referência: {diagnosis.bmi}</p>
          <p>Flexões: {PUSHUP_LABEL[plan.answers.pushupLevel]}</p>
          <p>{SQUAT_LABEL[plan.answers.squatLevel]}</p>
          <p>Experiência: {EXPERIENCE_LABEL[plan.answers.experience]}</p>
          <p>Restrições: {restrictions}</p>
          <p>{BAR_LABEL[plan.answers.barAccess]}</p>
          <p>{SLEEP_LABEL[plan.answers.sleep]}</p>
          <p>{ACTIVITY_LABEL[plan.answers.activity]}</p>
          <p>Sessões de {plan.answers.sessionMinutes} minutos</p>
        </CardContent>
      </Card>

      {diagnosis.adaptations.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="font-heading tracking-wide uppercase">Adaptações aplicadas</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              {diagnosis.adaptations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="font-heading tracking-wide uppercase">Prévia da semana 1</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {plan.weeks[0].days.map((day) => (
            <div key={day.dayIndex} className="rounded-lg border border-border p-3">
              <p className="font-medium">
                {day.weekdayLabel} · {day.title}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {day.exercises.map((exercise) => exercise.name).join(" · ")}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="rounded-2xl border border-gold/25 bg-[#141910] p-5">
        <p className="text-sm text-muted-foreground">
          {status === "gerando" && "Gerando e baixando o PDF…"}
          {status === "pronto" && "O PDF foi gerado e o download começou. Se o navegador bloqueou, use o botão abaixo."}
          {status === "erro" && "Não foi possível gerar o PDF automaticamente. Tente de novo pelo botão."}
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Button className="h-12 flex-1 font-heading tracking-wide uppercase" onClick={handleDownload}>
            <Download className="size-4" />
            Baixar meu Plano PDF
          </Button>
          <Button
            variant="outline"
            className="h-12 flex-1"
            onClick={() => {
              reset();
              router.push("/quiz");
            }}
          >
            <RotateCcw className="size-4" />
            Refazer diagnóstico
          </Button>
        </div>
      </div>
    </div>
  );
}
