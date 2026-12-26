/**
 * Testes do motor de personalização.
 * Rode com: npm test
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildPlan,
  computeBmi,
  countPrescribedExercises,
  isQuizComplete,
  resolveFrequency,
  resolveIntensity,
  selectPushId,
  selectSquatId,
} from "./personalization";
import type { QuizAnswers } from "./types";

const baseAnswers: QuizAnswers = {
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
  restrictions: [],
  intensity: "moderada",
  barAccess: "nao",
  sleep: "bom",
  activity: "leve",
};

describe("personalização", () => {
  it("valida o quiz completo", () => {
    assert.equal(isQuizComplete(baseAnswers), true);
    assert.equal(isQuizComplete({ name: "R" }), false);
  });

  it("calcula IMC com uma casa decimal", () => {
    assert.equal(computeBmi(82, 178), 25.9);
  });

  it("reduz frequência quando o sono é ruim", () => {
    assert.equal(resolveFrequency({ ...baseAnswers, frequency: 5, sleep: "ruim" }), 3);
  });

  it("rebaixa intensidade quando há duas restrições", () => {
    assert.equal(
      resolveIntensity({ ...baseAnswers, intensity: "intensa", restrictions: ["joelhos", "ombros"] }),
      "leve",
    );
  });

  it("usa flexão na parede ou inclinada para ombro e nível baixo", () => {
    assert.equal(selectPushId({ ...baseAnswers, pushupLevel: "zero", restrictions: ["ombros"] }), "flexao_parede");
    assert.equal(selectPushId({ ...baseAnswers, pushupLevel: "16_30", restrictions: ["ombros"] }), "flexao_inclinada");
  });

  it("usa agachamento na cadeira quando há restrição de joelho", () => {
    assert.equal(selectSquatId({ ...baseAnswers, squatLevel: "avancado", restrictions: ["joelhos"] }), "agachamento_caixa");
  });

  it("monta 4 semanas com dias e exercícios", () => {
    const plan = buildPlan(baseAnswers);
    assert.equal(plan.weeks.length, 4);
    assert.equal(plan.weeks[0].days.length, 4);
    assert.ok(countPrescribedExercises(plan) > 20);
    assert.ok(plan.exerciseCatalog.length > 0);
    assert.ok(plan.warmupRoutine.length > 0);
    assert.ok(plan.tips.length > 0);
  });

  it("não prescreve burpee quando há restrição de joelho", () => {
    const plan = buildPlan({ ...baseAnswers, restrictions: ["joelhos"], intensity: "intensa", experience: "avancado" });
    const ids = plan.weeks.flatMap((week) => week.days.flatMap((day) => day.exercises.map((item) => item.exerciseId)));
    assert.equal(ids.includes("burpee"), false);
    assert.equal(ids.includes("polichinelo"), false);
  });
});
