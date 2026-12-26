/**
 * Motor de personalização do plano de calistenia militar.
 *
 * Funções puras e testáveis: recebem as respostas do quiz e devolvem
 * diagnóstico, frequência efetiva, intensidade, substituições e o plano
 * completo de 4 semanas. Nenhuma função aqui acessa o DOM ou o Zustand.
 */

import { EXERCISES, getExercise, isExerciseSafe } from "./exercises";
import type {
  Diagnosis,
  Frequency,
  IntensityPref,
  PartialAnswers,
  PrescribedExercise,
  QuizAnswers,
  Restriction,
  TrainingPlan,
  TrainingWeek,
  WorkoutDay,
} from "./types";

const WEEKDAY_LABELS_3 = ["Segunda", "Quarta", "Sexta"];
const WEEKDAY_LABELS_4 = ["Segunda", "Terça", "Quinta", "Sexta"];
const WEEKDAY_LABELS_5 = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta"];

const WEEK_THEMES: Record<1 | 2 | 3 | 4, { theme: string; intent: string }> = {
  1: {
    theme: "Semana 1 — Adaptação",
    intent: "Aprender os padrões, calibrar a técnica e criar o hábito.",
  },
  2: {
    theme: "Semana 2 — Construção",
    intent: "Aumentar um pouco o volume e consolidar a execução.",
  },
  3: {
    theme: "Semana 3 — Intensificação",
    intent: "Pico controlado de volume, ainda com técnica limpa.",
  },
  4: {
    theme: "Semana 4 — Consolidação",
    intent: "Manter a qualidade, testar evolução e preparar o próximo ciclo.",
  },
};

/** Garante que o funil foi preenchido por completo antes de gerar o plano. */
export function isQuizComplete(answers: PartialAnswers): answers is QuizAnswers {
  return Boolean(
    answers.name &&
      answers.name.trim().length >= 2 &&
      answers.sex &&
      answers.ageBand &&
      typeof answers.weightKg === "number" &&
      answers.weightKg >= 35 &&
      answers.weightKg <= 250 &&
      typeof answers.heightCm === "number" &&
      answers.heightCm >= 120 &&
      answers.heightCm <= 230 &&
      answers.goal &&
      answers.pushupLevel &&
      answers.squatLevel &&
      answers.experience &&
      answers.frequency &&
      answers.sessionMinutes &&
      Array.isArray(answers.restrictions) &&
      answers.intensity &&
      answers.barAccess &&
      answers.sleep &&
      answers.activity,
  );
}

export function computeBmi(weightKg: number, heightCm: number): number {
  const meters = heightCm / 100;
  return Math.round((weightKg / (meters * meters)) * 10) / 10;
}

export function bmiLabel(bmi: number): string {
  if (bmi < 18.5) return "Abaixo da faixa de referência";
  if (bmi < 25) return "Faixa de referência";
  if (bmi < 30) return "Acima da faixa de referência";
  return "Faixa elevada — priorize consistência e recuperação";
}

function pushupScore(level: QuizAnswers["pushupLevel"]): number {
  return { zero: 0, "1_5": 1, "6_15": 2, "16_30": 3, "31_mais": 4 }[level];
}

function squatScore(level: QuizAnswers["squatLevel"]): number {
  return { iniciante: 0, basico: 1, intermediario: 2, avancado: 3 }[level];
}

function experienceScore(level: QuizAnswers["experience"]): number {
  return { nunca: 0, iniciante: 1, intermediario: 2, avancado: 3 }[level];
}

/**
 * Pontuação de prontidão de 0 a 100.
 * Combina força atual, experiência, sono, atividade e restrições.
 */
export function computeReadinessScore(answers: QuizAnswers): number {
  const strength = (pushupScore(answers.pushupLevel) / 4) * 35 + (squatScore(answers.squatLevel) / 3) * 20;
  const experience = (experienceScore(answers.experience) / 3) * 15;
  const sleep = { ruim: 2, regular: 6, bom: 10, excelente: 12 }[answers.sleep];
  const activity = { sedentario: 2, leve: 5, moderado: 8, alto: 10 }[answers.activity];
  const restrictionPenalty = answers.restrictions.length * 6;
  const agePenalty = answers.ageBand === "50_mais" ? 6 : answers.ageBand === "40_49" ? 3 : 0;
  const raw = strength + experience + sleep + activity - restrictionPenalty - agePenalty;
  return Math.max(8, Math.min(100, Math.round(raw)));
}

export function readinessLabel(score: number): string {
  if (score < 35) return "Base inicial — priorize técnica e regressões";
  if (score < 55) return "Condicionamento em construção";
  if (score < 75) return "Pronto para progressão consistente";
  return "Base sólida — volume e intensidade mais altos";
}

export function levelLabel(answers: QuizAnswers): string {
  const score = computeReadinessScore(answers);
  if (score < 35) return "Recruta";
  if (score < 55) return "Soldado";
  if (score < 75) return "Cabo";
  return "Sargento";
}

/**
 * Ajusta a frequência pedida quando recuperação, idade ou experiência
 * indicam que 5x seria excessivo. Nunca sobe acima do que a pessoa pediu.
 */
export function resolveFrequency(answers: QuizAnswers): Frequency {
  let frequency = answers.frequency;

  if (answers.experience === "nunca" || answers.pushupLevel === "zero") {
    frequency = Math.min(frequency, 4) as Frequency;
  }
  if (answers.sleep === "ruim") {
    frequency = Math.min(frequency, 3) as Frequency;
  }
  if (answers.ageBand === "50_mais" && answers.experience !== "avancado") {
    frequency = Math.min(frequency, 4) as Frequency;
  }
  if (answers.restrictions.length >= 2) {
    frequency = Math.min(frequency, 4) as Frequency;
  }

  return frequency;
}

/**
 * Rebaixa a intensidade quando há restrição, sono ruim, pouca experiência
 * ou idade mais alta. A preferência da pessoa é o teto, nunca o piso.
 */
export function resolveIntensity(answers: QuizAnswers): IntensityPref {
  const rank: Record<IntensityPref, number> = { leve: 0, moderada: 1, intensa: 2 };
  const fromRank = (value: number): IntensityPref =>
    value <= 0 ? "leve" : value === 1 ? "moderada" : "intensa";

  let current = rank[answers.intensity];

  if (answers.restrictions.length > 0) current = Math.min(current, 1);
  if (answers.restrictions.length >= 2) current = Math.min(current, 0);
  if (answers.sleep === "ruim") current = Math.min(current, 1);
  if (answers.experience === "nunca" || answers.pushupLevel === "zero") current = Math.min(current, 1);
  if (answers.ageBand === "50_mais") current = Math.min(current, 1);
  if (answers.activity === "sedentario" && answers.experience === "nunca") current = Math.min(current, 0);

  return fromRank(current);
}

/** Multiplicador de volume a partir de intensidade, tempo, sono e objetivo. */
export function volumeMultiplier(answers: QuizAnswers, intensity: IntensityPref): number {
  let multiplier = intensity === "leve" ? 0.8 : intensity === "moderada" ? 1 : 1.15;

  if (answers.sessionMinutes === 20) multiplier *= 0.75;
  if (answers.sessionMinutes === 30) multiplier *= 0.9;
  if (answers.sessionMinutes === 60) multiplier *= 1.1;

  if (answers.sleep === "ruim") multiplier *= 0.85;
  if (answers.sleep === "excelente") multiplier *= 1.05;

  if (answers.goal === "ganhar_musculo") multiplier *= 1.05;
  if (answers.goal === "perder_gordura" || answers.goal === "condicionamento") multiplier *= 1;

  if (answers.ageBand === "50_mais") multiplier *= 0.9;

  return Math.round(multiplier * 100) / 100;
}

function pickSafe(preferredIds: string[], restrictions: Restriction[], fallbackId: string): string {
  for (const id of preferredIds) {
    const exercise = getExercise(id);
    if (isExerciseSafe(exercise, restrictions)) return id;
  }
  return fallbackId;
}

/** Escolhe a variante de flexão conforme nível e restrição de ombro. */
export function selectPushId(answers: QuizAnswers): string {
  const shoulder = answers.restrictions.includes("ombros");
  if (shoulder) {
    if (answers.pushupLevel === "zero" || answers.pushupLevel === "1_5") return "flexao_parede";
    return "flexao_inclinada";
  }
  if (answers.pushupLevel === "zero") return "flexao_parede";
  if (answers.pushupLevel === "1_5") return "flexao_inclinada";
  if (answers.pushupLevel === "6_15") return "flexao_joelhos";
  if (answers.pushupLevel === "16_30") return "flexao_solo";
  return answers.intensity === "intensa" ? "flexao_diamante" : "flexao_solo";
}

export function selectSquatId(answers: QuizAnswers): string {
  const knees = answers.restrictions.includes("joelhos");
  if (knees || answers.squatLevel === "iniciante") return "agachamento_caixa";
  if (answers.squatLevel === "basico") return "agachamento_livre";
  if (answers.restrictions.includes("costas")) return "agachamento_livre";
  if (answers.squatLevel === "avancado") return "agachamento_pausa";
  return "agachamento_livre";
}

export function selectPullId(answers: QuizAnswers): string {
  const hasBar = answers.barAccess === "sim" || answers.barAccess === "as_vezes";
  if (answers.restrictions.includes("ombros")) {
    return hasBar ? "remada_toalha" : "anjo_reverso";
  }
  if (!hasBar) {
    return answers.experience === "avancado" ? "remada_mesa" : "remada_toalha";
  }
  if (answers.pushupLevel === "31_mais" && answers.experience !== "nunca") return "barra_fixa";
  if (answers.barAccess === "sim") return "barra_assistida";
  return "remada_mesa";
}

export function selectHingeId(answers: QuizAnswers): string {
  if (answers.restrictions.includes("costas")) return "ponte_gluteo";
  if (answers.experience === "nunca" || answers.squatLevel === "iniciante") return "ponte_gluteo";
  if (answers.squatLevel === "avancado") return "ponte_unilateral";
  return "bom_dia";
}

export function selectCoreId(answers: QuizAnswers): string {
  if (answers.restrictions.includes("costas")) return "dead_bug";
  if (answers.experience === "nunca") return "prancha_joelhos";
  return "prancha";
}

export function selectCardioId(answers: QuizAnswers, intensity: IntensityPref): string {
  const knees = answers.restrictions.includes("joelhos");
  const back = answers.restrictions.includes("costas");
  const shoulders = answers.restrictions.includes("ombros");

  if (knees || back || shoulders) return "polichinelo_sem_salto";
  if (intensity === "leve") return "marcha_joelhos";
  if (intensity === "intensa" && answers.experience !== "nunca") return "burpee";
  if (answers.goal === "perder_gordura" || answers.goal === "condicionamento") return "polichinelo";
  return "corrida_estacionaria";
}

function baseSets(intensity: IntensityPref, week: 1 | 2 | 3 | 4): number {
  const start = intensity === "leve" ? 2 : intensity === "moderada" ? 3 : 4;
  if (week === 1) return start;
  if (week === 2) return start;
  if (week === 3) return start + 1;
  return start;
}

function restFor(intensity: IntensityPref, goal: QuizAnswers["goal"]): number {
  if (goal === "ganhar_musculo") return intensity === "intensa" ? 75 : 90;
  if (goal === "perder_gordura" || goal === "condicionamento") return intensity === "leve" ? 45 : 35;
  return intensity === "intensa" ? 50 : 60;
}

function repsFor(
  exerciseId: string,
  pattern: "push" | "pull" | "squat" | "hinge" | "core" | "cardio",
  answers: QuizAnswers,
  week: 1 | 2 | 3 | 4,
  intensity: IntensityPref,
): string {
  const bump = week === 1 ? 0 : week === 2 ? 2 : week === 3 ? 3 : 2;

  if (pattern === "core" || exerciseId === "cadeira_isometrica") {
    const seconds = (intensity === "leve" ? 20 : intensity === "moderada" ? 30 : 40) + bump * 2;
    return `${seconds}s`;
  }
  if (pattern === "cardio") {
    const seconds = (answers.sessionMinutes <= 30 ? 30 : 40) + bump * 2;
    return `${seconds}s`;
  }
  if (pattern === "pull" && (answers.barAccess === "sim" || answers.barAccess === "as_vezes")) {
    if (answers.pushupLevel === "zero" || answers.pushupLevel === "1_5") return `${4 + bump} negativas`;
  }

  const base =
    answers.goal === "ganhar_musculo"
      ? intensity === "leve"
        ? 8
        : 10
      : intensity === "intensa"
        ? 15
        : 12;
  return `${base + bump}`;
}

function prescribe(
  exerciseId: string,
  answers: QuizAnswers,
  week: 1 | 2 | 3 | 4,
  intensity: IntensityPref,
  volume: number,
  substitutedFrom?: string,
): PrescribedExercise {
  const exercise = getExercise(exerciseId);
  const pattern =
    exercise.pattern === "mobility" ? "core" : exercise.pattern === "hinge" ? "hinge" : exercise.pattern;
  const sets = Math.max(2, Math.round(baseSets(intensity, week) * volume));
  const notes = substitutedFrom
    ? `Variante adaptada no lugar de ${getExercise(substitutedFrom).name}. ${exercise.cues}`
    : exercise.cues;

  return {
    exerciseId,
    name: exercise.name,
    sets,
    reps: repsFor(exerciseId, pattern, answers, week, intensity),
    restSec: restFor(intensity, answers.goal),
    notes,
    substitutedFrom,
  };
}

function warmupFor(answers: QuizAnswers): string[] {
  const items = [
    "2 minutos de marcha no lugar, respirando pelo nariz.",
    "10 círculos de braço para frente e 10 para trás.",
    "10 rotações de quadril para cada lado.",
  ];
  if (!answers.restrictions.includes("joelhos")) {
    items.push("10 agachamentos lentos até a profundidade confortável.");
  } else {
    items.push("10 pontes de glúteo lentas para ativar a cadeia posterior.");
  }
  if (!answers.restrictions.includes("ombros")) {
    items.push("8 flexões de preparação na parede ou inclinadas.");
  } else {
    items.push("10 elevações escapulares suaves, sem dor.");
  }
  return items;
}

function cooldownFor(answers: QuizAnswers): string[] {
  const items = [
    "Alongamento de peitoral na porta, 30 segundos de cada lado.",
    "Alongamento de posterior de coxa sentado, 30 segundos.",
    "Respiração diafragmática: 6 ciclos lentos.",
  ];
  if (!answers.restrictions.includes("costas")) {
    items.push("Alongamento de gato-vaca, 8 repetições lentas.");
  } else {
    items.push("Joelhos ao peito deitado, 30 segundos, sem forçar a lombar.");
  }
  if (!answers.restrictions.includes("joelhos")) {
    items.push("Alongamento de quadríceps em pé, 30 segundos por perna.");
  }
  return items;
}

function exerciseCount(minutes: QuizAnswers["sessionMinutes"]): number {
  if (minutes === 20) return 4;
  if (minutes === 30) return 5;
  if (minutes === 45) return 6;
  return 7;
}

interface DayTemplate {
  title: string;
  focus: string;
  slots: Array<"push" | "pull" | "squat" | "hinge" | "core" | "cardio" | "lunge" | "iso" | "extra_push" | "extra_core">;
}

function templatesFor(frequency: Frequency, goal: QuizAnswers["goal"]): DayTemplate[] {
  if (frequency === 3) {
    return [
      {
        title: "Corpo inteiro A — Empurrar",
        focus: "Peito, ombros estáveis, agachamento e core",
        slots: ["push", "squat", "hinge", "core", "cardio", "extra_push", "iso"],
      },
      {
        title: "Corpo inteiro B — Puxar",
        focus: "Costas, cadeia posterior e condicionamento",
        slots: ["pull", "hinge", "squat", "core", "cardio", "lunge", "extra_core"],
      },
      {
        title: "Corpo inteiro C — Capacidade",
        focus: goal === "ganhar_musculo" ? "Volume de força geral" : "Circuito militar de capacidade",
        slots: ["push", "pull", "squat", "core", "cardio", "hinge", "iso"],
      },
    ];
  }

  if (frequency === 4) {
    return [
      {
        title: "Superior — Empurrar e puxar",
        focus: "Tronco, escápulas e braços",
        slots: ["push", "pull", "extra_push", "core", "cardio", "iso", "extra_core"],
      },
      {
        title: "Inferior — Base de combate",
        focus: "Pernas, quadril e joelhos estáveis",
        slots: ["squat", "hinge", "lunge", "iso", "core", "cardio", "extra_core"],
      },
      {
        title: "Corpo inteiro — Integração",
        focus: "Padrões combinados em ritmo controlado",
        slots: ["push", "pull", "squat", "hinge", "core", "cardio", "lunge"],
      },
      {
        title: "Condicionamento tático",
        focus: goal === "ganhar_musculo" ? "Densidade e core" : "Fôlego e gasto calórico",
        slots: ["cardio", "push", "squat", "core", "pull", "cardio", "extra_core"],
      },
    ];
  }

  return [
    {
      title: "Empurrar",
      focus: "Flexões e estabilidade de ombro",
      slots: ["push", "extra_push", "core", "cardio", "iso", "extra_core", "pull"],
    },
    {
      title: "Puxar",
      focus: "Costas e postura",
      slots: ["pull", "hinge", "core", "cardio", "extra_core", "push", "iso"],
    },
    {
      title: "Pernas",
      focus: "Agachamento, quadril e base",
      slots: ["squat", "lunge", "hinge", "iso", "core", "cardio", "extra_core"],
    },
    {
      title: "Superior completo",
      focus: "Volume de tronco",
      slots: ["push", "pull", "extra_push", "core", "cardio", "iso", "extra_core"],
    },
    {
      title: "Capacidade operacional",
      focus: "Circuito de condicionamento militar",
      slots: ["cardio", "squat", "push", "pull", "core", "cardio", "hinge"],
    },
  ];
}

function resolveSlot(
  slot: DayTemplate["slots"][number],
  answers: QuizAnswers,
  intensity: IntensityPref,
): { id: string; substitutedFrom?: string } {
  const push = selectPushId(answers);
  const squat = selectSquatId(answers);
  const pull = selectPullId(answers);
  const hinge = selectHingeId(answers);
  const core = selectCoreId(answers);
  const cardio = selectCardioId(answers, intensity);

  switch (slot) {
    case "push":
      return { id: push, substitutedFrom: push !== "flexao_solo" ? "flexao_solo" : undefined };
    case "extra_push": {
      const extra = answers.restrictions.includes("ombros")
        ? "elevacao_ombro_chao"
        : answers.pushupLevel === "31_mais"
          ? "flexao_pike"
          : "mergulho_banco";
      const safe = pickSafe([extra, "flexao_inclinada", "flexao_parede"], answers.restrictions, "flexao_parede");
      return { id: safe, substitutedFrom: safe !== extra ? extra : undefined };
    }
    case "pull":
      return { id: pull, substitutedFrom: pull !== "barra_fixa" && answers.barAccess === "sim" ? "barra_fixa" : undefined };
    case "squat":
      return { id: squat, substitutedFrom: squat !== "agachamento_livre" ? "agachamento_livre" : undefined };
    case "lunge": {
      const preferred = answers.restrictions.includes("joelhos") ? "ponte_gluteo" : "afundo_reverso";
      const safe = pickSafe([preferred, "agachamento_caixa", "ponte_gluteo"], answers.restrictions, "ponte_gluteo");
      return { id: safe, substitutedFrom: safe !== "afundo_reverso" ? "afundo_reverso" : undefined };
    }
    case "hinge":
      return { id: hinge, substitutedFrom: hinge !== "bom_dia" ? "bom_dia" : undefined };
    case "core":
      return { id: core, substitutedFrom: core !== "prancha" ? "prancha" : undefined };
    case "extra_core": {
      const extra = answers.restrictions.includes("costas") ? "bird_dog" : "abdominal_curto";
      const safe = pickSafe([extra, "dead_bug", "bird_dog"], answers.restrictions, "dead_bug");
      return { id: safe, substitutedFrom: safe !== extra ? extra : undefined };
    }
    case "iso":
      return { id: "cadeira_isometrica" };
    case "cardio":
      return { id: cardio, substitutedFrom: cardio !== "polichinelo" ? "polichinelo" : undefined };
  }
}

function buildDay(
  template: DayTemplate,
  dayIndex: number,
  weekdayLabel: string,
  answers: QuizAnswers,
  week: 1 | 2 | 3 | 4,
  intensity: IntensityPref,
  volume: number,
): WorkoutDay {
  const count = exerciseCount(answers.sessionMinutes);
  const slots = template.slots.slice(0, count);
  const used = new Set<string>();
  const exercises: PrescribedExercise[] = [];

  for (const slot of slots) {
    const resolved = resolveSlot(slot, answers, intensity);
    let id = resolved.id;
    if (used.has(id)) {
      const fallback = pickSafe(
        ["marcha_joelhos", "dead_bug", "ponte_gluteo", "anjo_reverso", "flexao_parede"],
        answers.restrictions,
        "dead_bug",
      );
      id = used.has(fallback) ? "bird_dog" : fallback;
    }
    used.add(id);
    exercises.push(prescribe(id, answers, week, intensity, volume, resolved.substitutedFrom));
  }

  return {
    dayIndex,
    weekdayLabel,
    title: template.title,
    focus: template.focus,
    durationMin: answers.sessionMinutes,
    warmup: warmupFor(answers),
    exercises,
    cooldown: cooldownFor(answers),
  };
}

function weekdayLabels(frequency: Frequency): string[] {
  if (frequency === 3) return WEEKDAY_LABELS_3;
  if (frequency === 4) return WEEKDAY_LABELS_4;
  return WEEKDAY_LABELS_5;
}

export function buildDiagnosis(answers: QuizAnswers): Diagnosis {
  const bmi = computeBmi(answers.weightKg, answers.heightCm);
  const readinessScore = computeReadinessScore(answers);
  const resolvedFrequency = resolveFrequency(answers);
  const resolvedIntensity = resolveIntensity(answers);
  const volume = volumeMultiplier(answers, resolvedIntensity);
  const adaptations: string[] = [];

  if (resolvedFrequency !== answers.frequency) {
    adaptations.push(
      `A frequência foi ajustada de ${answers.frequency}x para ${resolvedFrequency}x por semana para proteger a recuperação.`,
    );
  }
  if (resolvedIntensity !== answers.intensity) {
    adaptations.push(
      `A intensidade foi calibrada de ${labelIntensity(answers.intensity)} para ${labelIntensity(resolvedIntensity)}.`,
    );
  }
  if (answers.restrictions.includes("joelhos")) {
    adaptations.push("Agachamentos e saltos foram trocados por variantes amigáveis aos joelhos.");
  }
  if (answers.restrictions.includes("costas")) {
    adaptations.push("O core e o cardio evitam impacto e flexão agressiva da lombar.");
  }
  if (answers.restrictions.includes("ombros")) {
    adaptations.push("As flexões começam inclinadas ou na parede, sem pike nem mergulho.");
  }
  if (answers.barAccess === "nao") {
    adaptations.push("Sem barra fixa, o puxar usa remada com toalha, mesa ou trabalho no solo.");
  }
  if (answers.pushupLevel === "zero" || answers.pushupLevel === "1_5") {
    adaptations.push("As flexões começam em regressão para construir as primeiras repetições limpas.");
  }

  const goalText = {
    perder_gordura: "perda de gordura com circuitos densos",
    ganhar_musculo: "ganho de massa com mais tensão e descanso",
    ambos: "recomposição: força e condicionamento",
    condicionamento: "capacidade aeróbica e disciplina militar",
  }[answers.goal];

  return {
    bmi,
    bmiLabel: bmiLabel(bmi),
    readinessScore,
    readinessLabel: readinessLabel(readinessScore),
    levelLabel: levelLabel(answers),
    resolvedFrequency,
    resolvedIntensity,
    volumeNote: `Multiplicador de volume: ${volume.toFixed(2)}. Sessões de ${answers.sessionMinutes} minutos.`,
    adaptations,
    summary: `${answers.name.trim()}, o plano foi montado para ${goalText}, ${resolvedFrequency} vezes por semana, com intensidade ${labelIntensity(resolvedIntensity)}.`,
  };
}

export function labelIntensity(intensity: IntensityPref): string {
  return { leve: "leve", moderada: "moderada", intensa: "intensa" }[intensity];
}

export function labelGoal(goal: QuizAnswers["goal"]): string {
  return {
    perder_gordura: "Perder gordura",
    ganhar_musculo: "Ganhar músculo",
    ambos: "Perder gordura e ganhar músculo",
    condicionamento: "Condicionamento",
  }[goal];
}

export function buildPlan(answers: QuizAnswers): TrainingPlan {
  const diagnosis = buildDiagnosis(answers);
  const volume = volumeMultiplier(answers, diagnosis.resolvedIntensity);
  const templates = templatesFor(diagnosis.resolvedFrequency, answers.goal);
  const labels = weekdayLabels(diagnosis.resolvedFrequency);

  const weeks: TrainingWeek[] = ([1, 2, 3, 4] as const).map((week) => ({
    week,
    theme: WEEK_THEMES[week].theme,
    intent: WEEK_THEMES[week].intent,
    days: templates.map((template, index) =>
      buildDay(
        template,
        index + 1,
        labels[index] ?? `Dia ${index + 1}`,
        answers,
        week,
        diagnosis.resolvedIntensity,
        volume,
      ),
    ),
  }));

  const usedIds = new Set<string>();
  for (const week of weeks) {
    for (const day of week.days) {
      for (const exercise of day.exercises) usedIds.add(exercise.exerciseId);
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    answers,
    diagnosis,
    weeks,
    exerciseCatalog: EXERCISES.filter((exercise) => usedIds.has(exercise.id)),
    warmupRoutine: warmupFor(answers),
    stretchRoutine: cooldownFor(answers),
    tips: buildTips(answers, diagnosis),
  };
}

function buildTips(answers: QuizAnswers, diagnosis: Diagnosis): string[] {
  const tips = [
    "Execute cada repetição com 2 segundos na descida. Velocidade sem controle não conta como progresso.",
    "Pare a série se a técnica quebrar. Qualidade vence quantidade neste ciclo de 4 semanas.",
    "Durma o máximo possível. O plano já reduz volume quando o sono está ruim — não compense com treino extra.",
    "Beba água ao longo do dia e faça uma refeição com proteína após o treino.",
    "Se sentir dor articular aguda, interrompa o exercício e use a regressão indicada no catálogo.",
    `Progressão: se completar todas as séries da semana com folga, acrescente 1 a 2 repetições na semana seguinte, sem pular etapas.`,
    `Frequência efetiva deste plano: ${diagnosis.resolvedFrequency} sessões. Não acrescente dias extras nas duas primeiras semanas.`,
  ];

  if (answers.goal === "perder_gordura") {
    tips.push("Para perda de gordura, mantenha os descansos curtos e caminhe 7 a 10 mil passos nos dias sem treino.");
  }
  if (answers.goal === "ganhar_musculo") {
    tips.push("Para hipertrofia, chegue perto da falha técnica nas duas últimas repetições, sem perder a postura.");
  }
  if (answers.restrictions.length > 0) {
    tips.push("Respeite as substituições. A versão adaptada é o treino certo para você, não uma versão inferior.");
  }

  return tips;
}

/** Usado nos testes para garantir que nenhum dia sai vazio. */
export function countPrescribedExercises(plan: TrainingPlan): number {
  return plan.weeks.reduce(
    (total, week) => total + week.days.reduce((dayTotal, day) => dayTotal + day.exercises.length, 0),
    0,
  );
}
