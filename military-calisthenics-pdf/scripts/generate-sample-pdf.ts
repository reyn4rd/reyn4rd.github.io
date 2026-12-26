/**
 * Gera um PDF de amostra com respostas fictícias, para verificação local.
 * Uso: npx tsx scripts/generate-sample-pdf.ts
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildPlan } from "../src/lib/personalization";
import { planPdfBlob } from "../src/lib/pdf";
import type { QuizAnswers } from "../src/lib/types";

const sample: QuizAnswers = {
  name: "Rafael",
  sex: "masculino",
  ageBand: "30_39",
  weightKg: 82,
  heightCm: 178,
  goal: "ambos",
  pushupLevel: "6_15",
  squatLevel: "basico",
  experience: "iniciante",
  frequency: 4,
  sessionMinutes: 45,
  restrictions: ["joelhos"],
  intensity: "moderada",
  barAccess: "nao",
  sleep: "bom",
  activity: "leve",
};

async function main() {
  const plan = buildPlan(sample);
  const blob = planPdfBlob(plan);
  const buffer = Buffer.from(await blob.arrayBuffer());
  const outDir = resolve("/opt/cursor/artifacts");
  mkdirSync(outDir, { recursive: true });
  const outPath = resolve(outDir, "plano_calistenia_militar_amostra.pdf");
  writeFileSync(outPath, buffer);
  console.log(`PDF gerado: ${outPath} (${buffer.length} bytes, ${plan.weeks.length} semanas)`);
}

void main();
