import Link from "next/link";
import { ArrowRight, Clock3, FileDown, Shield, Target } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SiteHeader } from "@/components/site-header";
import { cn } from "@/lib/utils";

const BENEFITS = [
  {
    icon: Target,
    title: "Diagnóstico real",
    text: "15 perguntas sobre nível, objetivo, restrições, sono e rotina. O plano nasce das suas respostas.",
  },
  {
    icon: Shield,
    title: "Adaptação militar",
    text: "Volume, intensidade e variantes mudam se houver dor no joelho, nas costas ou nos ombros.",
  },
  {
    icon: FileDown,
    title: "PDF na hora",
    text: "Ao final, o plano de 4 semanas é gerado no navegador e baixado automaticamente.",
  },
  {
    icon: Clock3,
    title: "Cabe na agenda",
    text: "Sessões de 20 a 60 minutos, 3 a 5 vezes por semana, com progressão semana a semana.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <SiteHeader />
      <main className="military-grid flex-1">
        <section className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:py-16">
          <p className="font-heading text-xs tracking-[0.28em] text-gold uppercase">
            Protocolo operacional · 4 semanas
          </p>
          <div className="max-w-3xl space-y-5">
            <h1 className="font-heading text-4xl leading-tight tracking-wide text-balance uppercase sm:text-6xl">
              Seu plano de calistenia militar, feito sob medida.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Responda o diagnóstico, descubra seu nível operacional e receba um PDF
              completo com treinos dia a dia, regressões, aquecimento e rastreador semanal.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/quiz"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 px-6 font-heading text-base tracking-wide uppercase",
              )}
            >
              Começar diagnóstico
              <ArrowRight className="size-4" />
            </Link>
            <p className="self-center text-sm text-muted-foreground">
              Leva cerca de 3 minutos. Sem cadastro.
            </p>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-5xl gap-4 px-4 pb-12 sm:grid-cols-2">
          {BENEFITS.map((item) => (
            <Card key={item.title} className="border-gold/15 bg-card/80">
              <CardHeader>
                <item.icon className="mb-2 size-5 text-gold" />
                <CardTitle className="font-heading tracking-wide uppercase">
                  {item.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">{item.text}</CardContent>
            </Card>
          ))}
        </section>

        <section className="mx-auto w-full max-w-5xl px-4 pb-16">
          <div className="rounded-2xl border border-gold/20 bg-[#141910] p-6 sm:p-8">
            <h2 className="font-heading text-2xl tracking-wide uppercase">O que entra no PDF</h2>
            <ul className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              <li>Capa personalizada com o seu nome</li>
              <li>Diagnóstico e adaptações aplicadas</li>
              <li>4 semanas com séries, repetições e descanso</li>
              <li>Catálogo com progressões e regressões</li>
              <li>Aquecimento, alongamento e dicas de execução</li>
              <li>Rastreador semanal para marcar os treinos</li>
            </ul>
            <Link
              href="/quiz"
              className={cn(
                buttonVariants({ size: "lg" }),
                "mt-6 h-12 px-6 font-heading tracking-wide uppercase",
              )}
            >
              Quero meu plano
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
