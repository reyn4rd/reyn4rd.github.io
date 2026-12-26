import { HydrationGate } from "@/components/hydration-gate";
import { QuizFlow } from "@/components/quiz-flow";
import { SiteHeader } from "@/components/site-header";

export default function QuizPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <SiteHeader compact />
      <HydrationGate>
        <QuizFlow />
      </HydrationGate>
    </div>
  );
}
