/**
 * Definição das 15 perguntas do funil, em português do Brasil.
 * A ordem aqui é a ordem exibida no quiz.
 */

import type {
  ActivityLevel,
  AgeBand,
  BarAccess,
  Experience,
  Frequency,
  Goal,
  IntensityPref,
  PushupLevel,
  Restriction,
  SessionMinutes,
  Sex,
  SleepQuality,
  SquatLevel,
} from "./types";

export type QuestionKind =
  | "text"
  | "single"
  | "multi"
  | "metrics";

export interface Option<T extends string | number = string> {
  value: T;
  label: string;
  hint?: string;
}

export interface Question {
  id: string;
  kind: QuestionKind;
  title: string;
  subtitle?: string;
}

export const QUESTIONS: Question[] = [
  {
    id: "name",
    kind: "text",
    title: "Como devemos te chamar no plano?",
    subtitle: "Seu nome aparece na capa do PDF personalizado.",
  },
  {
    id: "sex",
    kind: "single",
    title: "Qual é o seu sexo?",
    subtitle: "Usamos isso só para calibrar volume e referências de desempenho.",
  },
  {
    id: "ageBand",
    kind: "single",
    title: "Qual é a sua faixa de idade?",
  },
  {
    id: "metrics",
    kind: "metrics",
    title: "Qual é o seu peso e a sua altura?",
    subtitle: "Calculamos o IMC apenas como referência, sem julgamento.",
  },
  {
    id: "goal",
    kind: "single",
    title: "Qual é o seu objetivo principal nas próximas 4 semanas?",
  },
  {
    id: "pushupLevel",
    kind: "single",
    title: "Quantas flexões seguidas você consegue fazer hoje, com boa forma?",
  },
  {
    id: "squatLevel",
    kind: "single",
    title: "Como está o seu agachamento livre hoje?",
  },
  {
    id: "experience",
    kind: "single",
    title: "Qual é a sua experiência com calistenia ou treino militar?",
  },
  {
    id: "frequency",
    kind: "single",
    title: "Quantos dias por semana você quer treinar?",
  },
  {
    id: "sessionMinutes",
    kind: "single",
    title: "Quanto tempo você tem disponível por treino?",
  },
  {
    id: "restrictions",
    kind: "multi",
    title: "Você tem alguma restrição ou dor recorrente?",
    subtitle: "Pode marcar mais de uma. Se não houver, escolha “Nenhuma restrição”.",
  },
  {
    id: "intensity",
    kind: "single",
    title: "Qual intensidade você prefere sentir nos treinos?",
  },
  {
    id: "barAccess",
    kind: "single",
    title: "Você tem acesso a uma barra fixa?",
  },
  {
    id: "sleep",
    kind: "single",
    title: "Como está a qualidade do seu sono na maior parte das noites?",
  },
  {
    id: "activity",
    kind: "single",
    title: "Como é o seu nível de atividade no dia a dia, fora o treino?",
  },
];

export const SEX_OPTIONS: Option<Sex>[] = [
  { value: "masculino", label: "Masculino" },
  { value: "feminino", label: "Feminino" },
  { value: "prefiro_nao_dizer", label: "Prefiro não dizer" },
];

export const AGE_OPTIONS: Option<AgeBand>[] = [
  { value: "18_29", label: "18 a 29 anos" },
  { value: "30_39", label: "30 a 39 anos" },
  { value: "40_49", label: "40 a 49 anos" },
  { value: "50_mais", label: "50 anos ou mais" },
];

export const GOAL_OPTIONS: Option<Goal>[] = [
  { value: "perder_gordura", label: "Perder gordura", hint: "Mais densidade e gasto calórico" },
  { value: "ganhar_musculo", label: "Ganhar músculo", hint: "Mais tensão e progressão de força" },
  { value: "ambos", label: "Os dois", hint: "Recomposição: força + condicionamento" },
  { value: "condicionamento", label: "Condicionamento", hint: "Fôlego, resistência e disciplina" },
];

export const PUSHUP_OPTIONS: Option<PushupLevel>[] = [
  { value: "zero", label: "Nenhuma ainda", hint: "Começamos com regressões" },
  { value: "1_5", label: "1 a 5" },
  { value: "6_15", label: "6 a 15" },
  { value: "16_30", label: "16 a 30" },
  { value: "31_mais", label: "31 ou mais" },
];

export const SQUAT_OPTIONS: Option<SquatLevel>[] = [
  { value: "iniciante", label: "Iniciante", hint: "Ainda perco o equilíbrio ou a profundidade" },
  { value: "basico", label: "Básico", hint: "Faço 10 a 15 com controle" },
  { value: "intermediario", label: "Intermediário", hint: "Faço 20 ou mais com boa forma" },
  { value: "avancado", label: "Avançado", hint: "Agacho fundo e recupero rápido" },
];

export const EXPERIENCE_OPTIONS: Option<Experience>[] = [
  { value: "nunca", label: "Nunca treinei de forma estruturada" },
  { value: "iniciante", label: "Iniciante", hint: "Menos de 6 meses" },
  { value: "intermediario", label: "Intermediário", hint: "6 meses a 2 anos" },
  { value: "avancado", label: "Avançado", hint: "Mais de 2 anos consistentes" },
];

export const FREQUENCY_OPTIONS: Option<Frequency>[] = [
  { value: 3, label: "3 vezes por semana", hint: "Corpo inteiro, recuperação ampla" },
  { value: 4, label: "4 vezes por semana", hint: "Divisão superior / inferior" },
  { value: 5, label: "5 vezes por semana", hint: "Estilo militar, mais volume semanal" },
];

export const TIME_OPTIONS: Option<SessionMinutes>[] = [
  { value: 20, label: "Cerca de 20 minutos" },
  { value: 30, label: "Cerca de 30 minutos" },
  { value: 45, label: "Cerca de 45 minutos" },
  { value: 60, label: "60 minutos ou mais" },
];

export const RESTRICTION_OPTIONS: Option<Restriction | "nenhuma">[] = [
  { value: "joelhos", label: "Joelhos" },
  { value: "costas", label: "Costas / lombar" },
  { value: "ombros", label: "Ombros" },
  { value: "nenhuma", label: "Nenhuma restrição" },
];

export const INTENSITY_OPTIONS: Option<IntensityPref>[] = [
  { value: "leve", label: "Leve", hint: "Quero construir o hábito com segurança" },
  { value: "moderada", label: "Moderada", hint: "Desafio constante, sem esgotar" },
  { value: "intensa", label: "Intensa", hint: "Quero treinos no estilo operacional" },
];

export const BAR_OPTIONS: Option<BarAccess>[] = [
  { value: "sim", label: "Sim, tenho barra em casa ou academia" },
  { value: "as_vezes", label: "Às vezes", hint: "Parque, praça ou academia ocasional" },
  { value: "nao", label: "Não tenho barra" },
];

export const SLEEP_OPTIONS: Option<SleepQuality>[] = [
  { value: "ruim", label: "Ruim", hint: "Menos de 6 horas ou sono fragmentado" },
  { value: "regular", label: "Regular" },
  { value: "bom", label: "Bom", hint: "7 horas na maioria das noites" },
  { value: "excelente", label: "Excelente" },
];

export const ACTIVITY_OPTIONS: Option<ActivityLevel>[] = [
  { value: "sedentario", label: "Sedentário", hint: "Passo a maior parte do dia sentado" },
  { value: "leve", label: "Levemente ativo" },
  { value: "moderado", label: "Moderadamente ativo" },
  { value: "alto", label: "Muito ativo", hint: "Trabalho físico ou muitos passos" },
];

export const TOTAL_QUESTIONS = QUESTIONS.length;
