/** Rótulos em português para exibir o diagnóstico na tela de resultado. */

import type {
  ActivityLevel,
  AgeBand,
  BarAccess,
  Experience,
  PushupLevel,
  Restriction,
  Sex,
  SleepQuality,
  SquatLevel,
} from "./types";

export const SEX_LABEL: Record<Sex, string> = {
  masculino: "Masculino",
  feminino: "Feminino",
  prefiro_nao_dizer: "Prefiro não dizer",
};

export const AGE_LABEL: Record<AgeBand, string> = {
  "18_29": "18 a 29 anos",
  "30_39": "30 a 39 anos",
  "40_49": "40 a 49 anos",
  "50_mais": "50 anos ou mais",
};

export const PUSHUP_LABEL: Record<PushupLevel, string> = {
  zero: "Nenhuma flexão ainda",
  "1_5": "1 a 5 flexões",
  "6_15": "6 a 15 flexões",
  "16_30": "16 a 30 flexões",
  "31_mais": "31 ou mais flexões",
};

export const SQUAT_LABEL: Record<SquatLevel, string> = {
  iniciante: "Agachamento iniciante",
  basico: "Agachamento básico",
  intermediario: "Agachamento intermediário",
  avancado: "Agachamento avançado",
};

export const EXPERIENCE_LABEL: Record<Experience, string> = {
  nunca: "Sem experiência estruturada",
  iniciante: "Iniciante",
  intermediario: "Intermediário",
  avancado: "Avançado",
};

export const RESTRICTION_LABEL: Record<Restriction, string> = {
  joelhos: "Joelhos",
  costas: "Costas / lombar",
  ombros: "Ombros",
};

export const BAR_LABEL: Record<BarAccess, string> = {
  sim: "Tem barra fixa",
  nao: "Sem barra fixa",
  as_vezes: "Acesso eventual à barra",
};

export const SLEEP_LABEL: Record<SleepQuality, string> = {
  ruim: "Sono ruim",
  regular: "Sono regular",
  bom: "Sono bom",
  excelente: "Sono excelente",
};

export const ACTIVITY_LABEL: Record<ActivityLevel, string> = {
  sedentario: "Rotina sedentária",
  leve: "Levemente ativo",
  moderado: "Moderadamente ativo",
  alto: "Muito ativo",
};
