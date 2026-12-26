/**
 * Tipos compartilhados do quiz, do diagnóstico e do plano de 4 semanas.
 * Mantidos puros (sem React) para facilitar testes e a geração do PDF.
 */

export type Sex = "masculino" | "feminino" | "prefiro_nao_dizer";

export type AgeBand = "18_29" | "30_39" | "40_49" | "50_mais";

export type Goal = "perder_gordura" | "ganhar_musculo" | "ambos" | "condicionamento";

export type PushupLevel = "zero" | "1_5" | "6_15" | "16_30" | "31_mais";

export type SquatLevel = "iniciante" | "basico" | "intermediario" | "avancado";

export type Experience = "nunca" | "iniciante" | "intermediario" | "avancado";

export type Frequency = 3 | 4 | 5;

export type SessionMinutes = 20 | 30 | 45 | 60;

export type Restriction = "joelhos" | "costas" | "ombros";

export type IntensityPref = "leve" | "moderada" | "intensa";

export type BarAccess = "sim" | "nao" | "as_vezes";

export type SleepQuality = "ruim" | "regular" | "bom" | "excelente";

export type ActivityLevel = "sedentario" | "leve" | "moderado" | "alto";

/** Respostas completas do quiz. Campos opcionais só existem enquanto o funil está em andamento. */
export interface QuizAnswers {
  name: string;
  sex: Sex;
  ageBand: AgeBand;
  weightKg: number;
  heightCm: number;
  goal: Goal;
  pushupLevel: PushupLevel;
  squatLevel: SquatLevel;
  experience: Experience;
  frequency: Frequency;
  sessionMinutes: SessionMinutes;
  restrictions: Restriction[];
  intensity: IntensityPref;
  barAccess: BarAccess;
  sleep: SleepQuality;
  activity: ActivityLevel;
}

export type PartialAnswers = Partial<QuizAnswers>;

export type MovementPattern =
  | "push"
  | "pull"
  | "squat"
  | "hinge"
  | "core"
  | "cardio"
  | "mobility";

export type Difficulty = "regressao" | "base" | "progressao";

export interface ExerciseDefinition {
  id: string;
  name: string;
  pattern: MovementPattern;
  difficulty: Difficulty;
  cues: string;
  progression: string;
  regression: string;
  /** Restrições que tornam este exercício inadequado. */
  avoidIf: Restriction[];
  needsBar: boolean;
  impact: "baixo" | "medio" | "alto";
}

export interface PrescribedExercise {
  exerciseId: string;
  name: string;
  sets: number;
  reps: string;
  restSec: number;
  notes: string;
  substitutedFrom?: string;
}

export interface WorkoutDay {
  dayIndex: number;
  weekdayLabel: string;
  title: string;
  focus: string;
  durationMin: number;
  warmup: string[];
  exercises: PrescribedExercise[];
  cooldown: string[];
}

export interface TrainingWeek {
  week: 1 | 2 | 3 | 4;
  theme: string;
  intent: string;
  days: WorkoutDay[];
}

export interface Diagnosis {
  bmi: number;
  bmiLabel: string;
  readinessScore: number;
  readinessLabel: string;
  levelLabel: string;
  resolvedFrequency: Frequency;
  resolvedIntensity: IntensityPref;
  volumeNote: string;
  adaptations: string[];
  summary: string;
}

export interface TrainingPlan {
  generatedAt: string;
  answers: QuizAnswers;
  diagnosis: Diagnosis;
  weeks: TrainingWeek[];
  exerciseCatalog: ExerciseDefinition[];
  warmupRoutine: string[];
  stretchRoutine: string[];
  tips: string[];
}
