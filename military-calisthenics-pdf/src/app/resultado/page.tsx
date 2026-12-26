import { HydrationGate } from "@/components/hydration-gate";
import { ResultScreen } from "@/components/result-screen";
import { SiteHeader } from "@/components/site-header";

export default function ResultPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <SiteHeader compact />
      <HydrationGate>
        <ResultScreen />
      </HydrationGate>
    </div>
  );
}
