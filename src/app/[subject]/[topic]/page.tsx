import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTopic, subjects, subjectColor } from "@/content/registry";
import { Md } from "@/lib/md";
import { MindMap } from "@/components/topic/mind-map";
import { Hook } from "@/components/topic/hook";
import { WorkedExampleView } from "@/components/topic/worked-example";
import { Quiz } from "@/components/topic/quiz";
import { SimulationSlot } from "@/components/sims/slot";
import { SectionNav } from "@/components/topic/section-nav";
import { VisitMarker } from "@/components/topic/visit-marker";
import { problems } from "@/content/problems";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Code2, Lightbulb, Wrench, ChevronLeft, ChevronRight } from "lucide-react";

export function generateStaticParams() {
  return subjects.flatMap((s) => s.topics.map((t) => ({ subject: s.id, topic: t.slug })));
}

type P = { params: Promise<{ subject: string; topic: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { subject, topic } = await params;
  const r = getTopic(subject, topic);
  return { title: r ? `${r.topic.title} — ${r.subject.short}` : undefined, description: r?.topic.summary };
}

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-28 text-lg font-semibold">
      {children}
    </h2>
  );
}

export default async function TopicPage({ params }: P) {
  const { subject, topic } = await params;
  const r = getTopic(subject, topic);
  if (!r) notFound();
  const { subject: s, topic: t, index } = r;
  const key = `${s.id}/${t.slug}`;
  const prev = s.topics[index - 1];
  const next = s.topics[index + 1];
  const probs = t.problemIds.map((id) => problems.find((p) => p.id === id)).filter((p) => !!p);

  const nav = [
    { id: "prever", label: "1 Prever" },
    { id: "mapa", label: "2 Mapa" },
    { id: "teoria", label: "3 Teoria" },
    { id: "exemplos", label: "4 Exemplos" },
    ...(t.simulation ? [{ id: "simulacao", label: "5 Simular" }] : []),
    { id: "aplicacoes", label: "Aplicações" },
    { id: "quiz", label: "Quiz" },
    ...(probs.length ? [{ id: "codigo", label: "Código" }] : []),
  ];

  return (
    <article className="space-y-8">
      <VisitMarker k={key} />
      <header className="space-y-2">
        <Link href={`/${s.id}`} className={`text-xs font-medium ${subjectColor[s.id]}`}>
          {s.title} · tópico {index + 1}/{s.topics.length}
        </Link>
        <h1 className="text-2xl font-bold leading-tight">{t.title}</h1>
        <p className="text-sm text-muted-foreground">{t.summary}</p>
        <details className="rounded-lg border px-3 py-2 text-sm">
          <summary className="cursor-pointer font-medium">Ao final você deve conseguir…</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {t.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
          {t.prerequisites?.length ? <p className="mt-2 text-xs text-muted-foreground">Pré-requisitos: {t.prerequisites.join(", ")}</p> : null}
        </details>
      </header>

      <SectionNav items={nav} />

      <section className="space-y-2">
        <H2 id="prever">1. Antes de estudar: preveja</H2>
        <Hook question={t.hook.question} answer={t.hook.answer} />
      </section>

      <section className="space-y-2">
        <H2 id="mapa">2. Mapa mental</H2>
        <p className="text-xs text-muted-foreground">Toque num nó para ver a nota; toque em ± para abrir/fechar ramos.</p>
        <MindMap root={t.mindmap} />
      </section>

      <section className="space-y-4">
        <H2 id="teoria">3. Teoria</H2>
        {t.sections.map((sec) => (
          <div key={sec.title}>
            <h3 className="font-semibold">{sec.title}</h3>
            <Md text={sec.body} className="text-[15px]" />
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <H2 id="exemplos">4. Exemplos resolvidos</H2>
        <p className="text-xs text-muted-foreground">Tente o próximo passo de cabeça antes de revelar.</p>
        {t.workedExamples.map((ex, i) => (
          <WorkedExampleView key={i} n={i + 1} ex={ex} />
        ))}
        {t.commonMistakes.length > 0 && (
          <div className="rounded-xl border border-bad/40 bg-bad/5 p-3">
            <h3 className="mb-1 flex items-center gap-2 font-semibold">
              <AlertTriangle className="size-4 text-bad" /> Erros comuns
            </h3>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {t.commonMistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {t.simulation && (
        <section className="space-y-2">
          <H2 id="simulacao">5. Simulação</H2>
          <Md text={t.simulation.prompt} className="text-sm" />
          <SimulationSlot id={t.simulation.id} />
        </section>
      )}

      <section className="space-y-3">
        <H2 id="aplicacoes">Onde isso aparece</H2>
        <div className="grid gap-2">
          {t.applications.map((a) => (
            <div key={a.title} className="rounded-xl border p-3">
              <h3 className="flex items-center gap-2 font-medium">
                <Wrench className="size-4 text-muted-foreground" />
                {a.title}
              </h3>
              <Md text={a.text} className="text-sm" />
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-dashed p-3">
          <h3 className="mb-1 flex items-center gap-2 font-medium">
            <Lightbulb className="size-4 text-yellow-500" /> Curiosidades
          </h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {t.curiosities.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="space-y-2">
        <H2 id="quiz">Quiz (prática de recuperação)</H2>
        <p className="text-xs text-muted-foreground">Responda sem olhar a teoria. Erros entram na sua fila de revisão.</p>
        <Quiz questions={t.quiz} quizKey={key} />
      </section>

      {probs.length > 0 && (
        <section className="space-y-2">
          <H2 id="codigo">Problemas de programação</H2>
          <div className="grid gap-2">
            {probs.map((p) => (
              <Link key={p.id} href={`/playground/${p.id}`} className="flex items-center gap-3 rounded-xl border p-3 hover:bg-accent/50">
                <Code2 className="size-5 text-muted-foreground" />
                <span className="mr-auto text-sm font-medium">{p.title}</span>
                <Badge variant="outline">{"●".repeat(p.difficulty)}</Badge>
              </Link>
            ))}
          </div>
        </section>
      )}

      <nav className="flex justify-between gap-2 border-t pt-4">
        {prev ? (
          <Button asChild variant="ghost" size="sm">
            <Link href={`/${s.id}/${prev.slug}`}>
              <ChevronLeft /> {prev.title}
            </Link>
          </Button>
        ) : (
          <span />
        )}
        {next && (
          <Button asChild variant="ghost" size="sm">
            <Link href={`/${s.id}/${next.slug}`}>
              {next.title} <ChevronRight />
            </Link>
          </Button>
        )}
      </nav>
    </article>
  );
}
