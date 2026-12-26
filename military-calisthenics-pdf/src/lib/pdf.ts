/**
 * Geração client-side do PDF do plano de 4 semanas.
 * Visual militar: fundo escuro na capa, faixas verde-oliva e detalhes dourados.
 * Usa apenas jsPDF — sem servidor e sem segredos.
 */

import { jsPDF } from "jspdf";
import { labelGoal, labelIntensity } from "./personalization";
import type { TrainingPlan, WorkoutDay } from "./types";

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 16;
const CONTENT_W = PAGE_W - MARGIN * 2;

const OLIVE: [number, number, number] = [46, 58, 32];
const OLIVE_DEEP: [number, number, number] = [22, 28, 16];
const GOLD: [number, number, number] = [201, 162, 74];
const CREAM: [number, number, number] = [244, 239, 226];
const INK: [number, number, number] = [28, 32, 24];
const MUTED: [number, number, number] = [90, 94, 82];
const RULE: [number, number, number] = [214, 208, 190];
const ROW_ALT: [number, number, number] = [245, 242, 232];

class PlanPdf {
  private doc: jsPDF;
  private y = MARGIN;
  private page = 1;
  private plan: TrainingPlan;

  constructor(plan: TrainingPlan) {
    this.plan = plan;
    this.doc = new jsPDF({ unit: "mm", format: "a4" });
  }

  build(): jsPDF {
    this.drawCover();
    this.drawDiagnosis();
    this.drawPlanOverview();
    for (const week of this.plan.weeks) {
      this.drawWeek(week.week, week.theme, week.intent, week.days);
    }
    this.drawCatalog();
    this.drawRoutines();
    this.drawTracker();
    this.drawTips();
    this.stampFooters();
    return this.doc;
  }

  private addPage(): void {
    this.doc.addPage();
    this.page += 1;
    this.y = 22;
    this.drawInnerHeader();
  }

  private ensure(space: number): void {
    if (this.y + space > PAGE_H - 18) this.addPage();
  }

  private drawCover(): void {
    const { answers, diagnosis } = this.plan;
    this.doc.setFillColor(...OLIVE_DEEP);
    this.doc.rect(0, 0, PAGE_W, PAGE_H, "F");

    this.doc.setFillColor(...GOLD);
    this.doc.rect(0, 0, PAGE_W, 8, "F");
    this.doc.rect(0, PAGE_H - 8, PAGE_W, 8, "F");

    this.doc.setDrawColor(...GOLD);
    this.doc.setLineWidth(0.6);
    this.doc.rect(12, 18, PAGE_W - 24, PAGE_H - 36);

    this.doc.setTextColor(...GOLD);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(11);
    this.doc.text("PROTOCOLO OPERACIONAL  ·  4 SEMANAS", PAGE_W / 2, 40, { align: "center" });

    this.doc.setTextColor(...CREAM);
    this.doc.setFontSize(28);
    this.doc.text("CALISTENIA", PAGE_W / 2, 62, { align: "center" });
    this.doc.text("MILITAR", PAGE_W / 2, 74, { align: "center" });

    this.doc.setDrawColor(...GOLD);
    this.doc.line(70, 82, 140, 82);

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(12);
    this.doc.setTextColor(...GOLD);
    this.doc.text("PLANO PERSONALIZADO DE TREINO", PAGE_W / 2, 92, { align: "center" });

    this.doc.setFillColor(...OLIVE);
    this.doc.roundedRect(28, 108, PAGE_W - 56, 52, 2, 2, "F");
    this.doc.setTextColor(...GOLD);
    this.doc.setFontSize(10);
    this.doc.text("PREPARADO PARA", PAGE_W / 2, 120, { align: "center" });
    this.doc.setTextColor(...CREAM);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(22);
    this.doc.text(answers.name.trim().toUpperCase(), PAGE_W / 2, 134, { align: "center" });
    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(11);
    this.doc.text(`Nível ${diagnosis.levelLabel}  ·  Prontidão ${diagnosis.readinessScore}/100`, PAGE_W / 2, 146, {
      align: "center",
    });

    const facts = [
      ["Objetivo", labelGoal(answers.goal)],
      ["Frequência", `${diagnosis.resolvedFrequency}x por semana`],
      ["Sessão", `${answers.sessionMinutes} minutos`],
      ["Intensidade", labelIntensity(diagnosis.resolvedIntensity)],
    ];

    facts.forEach((fact, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = 32 + col * 78;
      const y = 176 + row * 22;
      this.doc.setTextColor(...GOLD);
      this.doc.setFontSize(9);
      this.doc.text(fact[0].toUpperCase(), x, y);
      this.doc.setTextColor(...CREAM);
      this.doc.setFontSize(12);
      this.doc.text(fact[1], x, y + 7);
    });

    this.doc.setTextColor(...GOLD);
    this.doc.setFontSize(9);
    this.doc.text("Documento gerado no navegador  ·  Uso pessoal", PAGE_W / 2, 268, { align: "center" });
    this.doc.setTextColor(180, 176, 160);
    this.doc.setFontSize(8);
    this.doc.text(
      "Este plano não substitui avaliação médica. Interrompa em caso de dor aguda.",
      PAGE_W / 2,
      276,
      { align: "center" },
    );
  }

  private drawInnerHeader(): void {
    this.doc.setFillColor(...OLIVE_DEEP);
    this.doc.rect(0, 0, PAGE_W, 14, "F");
    this.doc.setFillColor(...GOLD);
    this.doc.rect(0, 14, PAGE_W, 1.2, "F");
    this.doc.setTextColor(...GOLD);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(8);
    this.doc.text("CALISTENIA MILITAR  ·  PLANO DE 4 SEMANAS", MARGIN, 9);
    this.doc.setFont("helvetica", "normal");
    this.doc.setTextColor(...CREAM);
    this.doc.text(this.plan.answers.name.trim(), PAGE_W - MARGIN, 9, { align: "right" });
  }

  private sectionTitle(title: string): void {
    this.ensure(16);
    this.doc.setFillColor(...OLIVE);
    this.doc.rect(MARGIN, this.y, CONTENT_W, 9, "F");
    this.doc.setTextColor(...GOLD);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(11);
    this.doc.text(title.toUpperCase(), MARGIN + 3, this.y + 6.2);
    this.y += 14;
  }

  private bodyText(text: string, size = 10): void {
    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(size);
    this.doc.setTextColor(...INK);
    const lines = this.doc.splitTextToSize(text, CONTENT_W);
    this.ensure(lines.length * 5 + 2);
    this.doc.text(lines, MARGIN, this.y);
    this.y += lines.length * 5 + 2;
  }

  private bullet(text: string): void {
    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(10);
    const lines = this.doc.splitTextToSize(text, CONTENT_W - 6);
    this.ensure(lines.length * 5 + 1);
    this.doc.setFillColor(...GOLD);
    this.doc.circle(MARGIN + 1.4, this.y - 1.2, 0.9, "F");
    this.doc.setTextColor(...INK);
    this.doc.text(lines, MARGIN + 5, this.y);
    this.y += lines.length * 5 + 1.5;
  }

  private drawDiagnosis(): void {
    this.addPage();
    const { answers, diagnosis } = this.plan;
    this.sectionTitle("Diagnóstico");
    this.bodyText(diagnosis.summary);
    this.y += 2;

    const rows: Array<[string, string]> = [
      ["Nome", answers.name.trim()],
      ["Objetivo", labelGoal(answers.goal)],
      ["IMC de referência", `${diagnosis.bmi} — ${diagnosis.bmiLabel}`],
      ["Nível operacional", diagnosis.levelLabel],
      ["Prontidão", `${diagnosis.readinessScore}/100 — ${diagnosis.readinessLabel}`],
      ["Frequência efetiva", `${diagnosis.resolvedFrequency}x por semana`],
      ["Intensidade efetiva", labelIntensity(diagnosis.resolvedIntensity)],
      ["Volume", diagnosis.volumeNote],
    ];

    rows.forEach((row, index) => {
      this.ensure(8);
      if (index % 2 === 0) {
        this.doc.setFillColor(...ROW_ALT);
        this.doc.rect(MARGIN, this.y - 4.5, CONTENT_W, 8, "F");
      }
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(9);
      this.doc.setTextColor(...OLIVE);
      this.doc.text(row[0], MARGIN + 2, this.y);
      this.doc.setFont("helvetica", "normal");
      this.doc.setTextColor(...INK);
      const value = this.doc.splitTextToSize(row[1], 110);
      this.doc.text(value[0], MARGIN + 52, this.y);
      this.y += 8;
    });

    this.y += 4;
    this.sectionTitle("Adaptações aplicadas");
    if (diagnosis.adaptations.length === 0) {
      this.bodyText("Nenhuma restrição exigiu substituição. O plano segue a progressão padrão do seu nível.");
    } else {
      diagnosis.adaptations.forEach((item) => this.bullet(item));
    }
  }

  private drawPlanOverview(): void {
    this.y += 4;
    this.sectionTitle("Como usar este plano");
    this.bullet("Treine nos dias indicados. Os demais dias são de recuperação ativa: caminhada leve e sono.");
    this.bullet("Cada sessão tem aquecimento, bloco principal e volta à calma. Não pule o aquecimento.");
    this.bullet("Anote a conclusão no rastreador semanal ao final deste documento.");
    this.bullet("Semana 1 ensina o padrão. Semanas 2 e 3 sobem o volume. Semana 4 consolida.");
  }

  private drawWeek(week: number, theme: string, intent: string, days: WorkoutDay[]): void {
    this.addPage();
    this.sectionTitle(theme);
    this.bodyText(intent);
    this.y += 2;

    for (const day of days) {
      this.drawDay(week, day);
    }
  }

  private drawDay(week: number, day: WorkoutDay): void {
    this.ensure(28);
    this.doc.setFillColor(...OLIVE_DEEP);
    this.doc.rect(MARGIN, this.y, CONTENT_W, 10, "F");
    this.doc.setTextColor(...GOLD);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(10);
    this.doc.text(`S${week}  ·  ${day.weekdayLabel}  ·  ${day.title}`, MARGIN + 3, this.y + 6.5);
    this.y += 13;

    this.doc.setFont("helvetica", "italic");
    this.doc.setFontSize(9);
    this.doc.setTextColor(...MUTED);
    this.doc.text(`${day.focus}  ·  ${day.durationMin} min`, MARGIN, this.y);
    this.y += 6;

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(8);
    this.doc.setFillColor(...OLIVE);
    this.doc.rect(MARGIN, this.y, CONTENT_W, 7, "F");
    this.doc.setTextColor(...CREAM);
    this.doc.text("Exercício", MARGIN + 2, this.y + 4.8);
    this.doc.text("Séries", MARGIN + 88, this.y + 4.8);
    this.doc.text("Reps", MARGIN + 108, this.y + 4.8);
    this.doc.text("Descanso", MARGIN + 132, this.y + 4.8);
    this.y += 7;

    day.exercises.forEach((exercise, index) => {
      const noteLines = this.doc.splitTextToSize(exercise.notes, CONTENT_W - 4);
      const rowH = 7 + noteLines.length * 3.6;
      this.ensure(rowH + 2);
      if (index % 2 === 0) {
        this.doc.setFillColor(...ROW_ALT);
        this.doc.rect(MARGIN, this.y, CONTENT_W, rowH, "F");
      }
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(9);
      this.doc.setTextColor(...INK);
      this.doc.text(exercise.name, MARGIN + 2, this.y + 4.5);
      this.doc.setFont("helvetica", "normal");
      this.doc.text(String(exercise.sets), MARGIN + 90, this.y + 4.5);
      this.doc.text(exercise.reps, MARGIN + 108, this.y + 4.5);
      this.doc.text(`${exercise.restSec}s`, MARGIN + 134, this.y + 4.5);
      this.doc.setFontSize(7.5);
      this.doc.setTextColor(...MUTED);
      this.doc.text(noteLines, MARGIN + 2, this.y + 8.5);
      this.y += rowH;
    });

    this.y += 6;
  }

  private drawCatalog(): void {
    this.addPage();
    this.sectionTitle("Catálogo de exercícios");
    this.bodyText(
      "Use a progressão quando completar todas as séries com técnica limpa. Use a regressão se a forma quebrar ou surgir desconforto.",
    );
    this.y += 2;

    for (const exercise of this.plan.exerciseCatalog) {
      this.ensure(28);
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(11);
      this.doc.setTextColor(...OLIVE);
      this.doc.text(exercise.name, MARGIN, this.y);
      this.y += 5;
      this.bodyText(`Execução: ${exercise.cues}`, 9);
      this.bodyText(`Progressão: ${exercise.progression}`, 9);
      this.bodyText(`Regressão: ${exercise.regression}`, 9);
      this.doc.setDrawColor(...RULE);
      this.doc.line(MARGIN, this.y, PAGE_W - MARGIN, this.y);
      this.y += 5;
    }
  }

  private drawRoutines(): void {
    this.addPage();
    this.sectionTitle("Aquecimento padrão");
    this.bodyText("Faça este bloco antes de todas as sessões. Deve durar de 5 a 8 minutos.");
    this.plan.warmupRoutine.forEach((item, index) => this.bullet(`${index + 1}. ${item}`));

    this.y += 4;
    this.sectionTitle("Alongamento e volta à calma");
    this.bodyText("Após o último exercício, reduza o ritmo e alongue sem insistir na dor.");
    this.plan.stretchRoutine.forEach((item, index) => this.bullet(`${index + 1}. ${item}`));
  }

  private drawTracker(): void {
    this.addPage();
    this.sectionTitle("Rastreador semanal");
    this.bodyText("Marque cada sessão concluída. O objetivo é fechar as 4 semanas, não ser perfeito em um único dia.");
    this.y += 2;

    const frequency = this.plan.diagnosis.resolvedFrequency;
    const colW = CONTENT_W / (frequency + 1);

    for (const week of this.plan.weeks) {
      this.ensure(18 + frequency * 2);
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(10);
      this.doc.setTextColor(...OLIVE);
      this.doc.text(`Semana ${week.week}`, MARGIN, this.y);
      this.y += 4;

      this.doc.setFillColor(...OLIVE);
      this.doc.rect(MARGIN, this.y, CONTENT_W, 8, "F");
      this.doc.setTextColor(...CREAM);
      this.doc.setFontSize(8);
      this.doc.text("Semana", MARGIN + 2, this.y + 5.2);
      week.days.forEach((day, index) => {
        this.doc.text(day.weekdayLabel.slice(0, 3), MARGIN + colW * (index + 1) + 4, this.y + 5.2);
      });
      this.y += 8;

      this.doc.setDrawColor(...RULE);
      this.doc.setFillColor(255, 255, 255);
      this.doc.rect(MARGIN, this.y, CONTENT_W, 12, "FD");
      this.doc.setTextColor(...INK);
      this.doc.setFont("helvetica", "normal");
      this.doc.text(`S${week.week}`, MARGIN + 2, this.y + 7.5);
      week.days.forEach((_, index) => {
        const x = MARGIN + colW * (index + 1) + colW / 2 - 2.5;
        this.doc.setDrawColor(...OLIVE);
        this.doc.rect(x, this.y + 3.2, 5, 5);
      });
      this.y += 18;
    }

    this.y += 2;
    this.sectionTitle("Registro de evolução");
    this.bodyText("Anote abaixo as flexões máximas e a sensação geral ao final de cada semana.");
    ["Semana 1", "Semana 2", "Semana 3", "Semana 4"].forEach((label) => {
      this.ensure(12);
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(9);
      this.doc.setTextColor(...OLIVE);
      this.doc.text(label, MARGIN, this.y);
      this.doc.setDrawColor(...RULE);
      this.doc.line(MARGIN + 24, this.y + 1, PAGE_W - MARGIN, this.y + 1);
      this.y += 10;
    });
  }

  private drawTips(): void {
    this.addPage();
    this.sectionTitle("Dicas de execução e progressão");
    this.plan.tips.forEach((tip) => this.bullet(tip));

    this.y += 6;
    this.sectionTitle("Aviso");
    this.bodyText(
      "Este material é educativo e foi gerado automaticamente a partir das suas respostas. Não substitui médico, fisioterapeuta ou profissional de educação física. Se você tem condição clínica, gestação ou lesão recente, busque liberação profissional antes de iniciar.",
    );
  }

  private stampFooters(): void {
    const total = this.doc.getNumberOfPages();
    for (let i = 2; i <= total; i += 1) {
      this.doc.setPage(i);
      this.doc.setFillColor(...OLIVE_DEEP);
      this.doc.rect(0, PAGE_H - 10, PAGE_W, 10, "F");
      this.doc.setTextColor(...GOLD);
      this.doc.setFont("helvetica", "normal");
      this.doc.setFontSize(8);
      this.doc.text("Calistenia Militar  ·  Plano personalizado", MARGIN, PAGE_H - 4);
      this.doc.text(`${i - 1} / ${total - 1}`, PAGE_W - MARGIN, PAGE_H - 4, { align: "right" });
    }
  }
}

export function buildPlanPdf(plan: TrainingPlan): jsPDF {
  return new PlanPdf(plan).build();
}

export function downloadPlanPdf(plan: TrainingPlan): void {
  const doc = buildPlanPdf(plan);
  const safeName = plan.answers.name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  doc.save(`plano-calistenia-militar-${safeName || "recruta"}.pdf`);
}

/** Gera o PDF em memória — útil para testes e para o botão de novo download. */
export function planPdfBlob(plan: TrainingPlan): Blob {
  return buildPlanPdf(plan).output("blob");
}
