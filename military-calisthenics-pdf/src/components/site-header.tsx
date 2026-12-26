import Link from "next/link";
import { Shield } from "lucide-react";

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className="border-b border-gold/20 bg-[#0c100a]/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-gold">
          <Shield className="size-5" />
          <span className="font-heading text-sm tracking-[0.22em] uppercase">
            Calistenia Militar
          </span>
        </Link>
        {!compact && (
          <span className="hidden text-xs tracking-widest text-muted-foreground uppercase sm:block">
            Protocolo de 4 semanas
          </span>
        )}
      </div>
    </header>
  );
}
