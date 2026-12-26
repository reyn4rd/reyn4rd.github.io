"use client";

/**
 * Estado do funil. Persistido em sessionStorage para o usuário não perder
 * o progresso se recarregar a página no meio do quiz.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { TOTAL_QUESTIONS } from "@/lib/questions";
import { isQuizComplete } from "@/lib/personalization";
import type { PartialAnswers, QuizAnswers, Restriction } from "@/lib/types";

interface QuizState {
  step: number;
  answers: PartialAnswers;
  hydrated: boolean;
  pdfDownloaded: boolean;
  setHydrated: (value: boolean) => void;
  setAnswer: <K extends keyof QuizAnswers>(key: K, value: QuizAnswers[K]) => void;
  toggleRestriction: (value: Restriction | "nenhuma") => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  markPdfDownloaded: () => void;
  reset: () => void;
  completeAnswers: () => QuizAnswers | null;
}

const initialAnswers: PartialAnswers = {};

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      step: 0,
      answers: initialAnswers,
      hydrated: false,
      pdfDownloaded: false,
      setHydrated: (value) => set({ hydrated: value }),
      setAnswer: (key, value) =>
        set((state) => ({
          answers: { ...state.answers, [key]: value },
        })),
      toggleRestriction: (value) =>
        set((state) => {
          if (value === "nenhuma") {
            return { answers: { ...state.answers, restrictions: [] } };
          }
          const current = state.answers.restrictions ?? [];
          const exists = current.includes(value);
          const next = exists ? current.filter((item) => item !== value) : [...current, value];
          return { answers: { ...state.answers, restrictions: next } };
        }),
      nextStep: () =>
        set((state) => ({
          step: Math.min(state.step + 1, TOTAL_QUESTIONS - 1),
        })),
      prevStep: () =>
        set((state) => ({
          step: Math.max(state.step - 1, 0),
        })),
      goToStep: (step) => set({ step }),
      markPdfDownloaded: () => set({ pdfDownloaded: true }),
      reset: () => set({ step: 0, answers: initialAnswers, pdfDownloaded: false }),
      completeAnswers: () => {
        const { answers } = get();
        return isQuizComplete(answers) ? answers : null;
      },
    }),
    {
      name: "calistenia-militar-quiz",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        step: state.step,
        answers: state.answers,
        pdfDownloaded: state.pdfDownloaded,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
