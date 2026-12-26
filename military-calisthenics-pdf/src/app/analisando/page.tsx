import { AnalyzingScreen } from "@/components/analyzing-screen";
import { HydrationGate } from "@/components/hydration-gate";
import { SiteHeader } from "@/components/site-header";

export default function AnalyzingPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <SiteHeader compact />
      <HydrationGate>
        <AnalyzingScreen />
      </HydrationGate>
    </div>
  );
}
