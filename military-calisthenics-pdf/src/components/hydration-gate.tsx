"use client";

import { useEffect } from "react";
import { useQuizStore } from "@/store/quiz-store";

/** Evita flash de estado vazio enquanto o sessionStorage reidrata o Zustand. */
export function HydrationGate({ children }: { children: React.ReactNode }) {
  const hydrated = useQuizStore((state) => state.hydrated);
  const setHydrated = useQuizStore((state) => state.setHydrated);

  useEffect(() => {
    const unsub = useQuizStore.persist.onFinishHydration(() => setHydrated(true));
    if (useQuizStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, [setHydrated]);

  if (!hydrated) {
    return (
      <div className="flex flex-1 items-center justify-center px-4 py-20 text-sm text-muted-foreground">
        Carregando seu progresso…
      </div>
    );
  }

  return <>{children}</>;
}
