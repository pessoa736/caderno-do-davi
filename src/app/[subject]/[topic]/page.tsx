import { Link } from "@/components/ui/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTopic, subjects, subjectColor } from "@/content/registry";
import { Linha, Md } from "@/lib/md";
import { semMarcas } from "@/lib/indices";
import { MindMap } from "@/components/topic/mind-map";
import { Hook } from "@/components/topic/hook";
import { HistoriaSlides } from "@/components/topic/historia";
import { WorkedExampleView } from "@/components/topic/worked-example";
import { AntesDeComecar } from "@/components/topic/antes";
import { Pausa } from "@/components/topic/pausa";
import { Quiz } from "@/components/topic/quiz";
import { ExerciseCard } from "@/components/topic/exercise-card";
import { SimulationSlot } from "@/components/sims/slot";
import { TopicTabs, NextTab, type TabDef } from "@/components/topic/topic-tabs";
import { LeituraProvider, LeituraAviso, Trava } from "@/components/topic/leitura";
import { Ouvir } from "@/components/topic/ouvir";
import { tempoLeitura } from "@/lib/leitura";
import { VisitMarker } from "@/components/topic/visit-marker";
import { SolvedMark } from "@/components/playground/solved-mark";
import { TabsContent } from "@/components/ui/tabs";
import { TopicList, TopicSidebar } from "@/components/topic/topic-sidebar";
import { TopicDrawers } from "@/components/topic/topic-drawers";
import { TopicToc, type TocItem } from "@/components/topic/topic-toc";
import { problems } from "@/content/problems";
import { luaSpecs } from "@/content/problems/lua";
import { exercises } from "@/content/exercises";
import { exemplos } from "@/content/playground";
import { CartaoPlayground } from "@/components/playground/cartao";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, BookOpen, Brain, ChevronLeft, ChevronRight, Code2, Lightbulb, PencilLine, SlidersHorizontal, Wrench } from "lucide-react";

export function generateStaticParams() {
  return subjects.flatMap((s) => s.topics.map((t) => ({ subject: s.id, topic: t.slug })));
}

type P = { params: Promise<{ subject: string; topic: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { subject, topic } = await params;
  const r = getTopic(subject, topic);
  return { title: r ? `${r.topic.title} — ${r.subject.short}` : undefined, description: r && semMarcas(r.topic.summary) };
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-semibold">{children}</h2>;
}

// Abas que guardam estado (respostas) ficam montadas e só escondidas.
const keep = "data-[state=inactive]:hidden space-y-4";

export default async function TopicPage({ params }: P) {
  const { subject, topic } = await params;
  const r = getTopic(subject, topic);
  if (!r) notFound();
  const { subject: s, topic: t, index } = r;
  const key = `${s.id}/${t.slug}`;
  const prev = s.topics[index - 1];
  const next = s.topics[index + 1];
  const luaProbs = t.problemIds.filter((id) => luaSpecs[id]).map((id) => problems.find((p) => p.id === id)!);
  const exs = exercises[key] ?? [];

  const tabs: TabDef[] = [
    { id: "ler", label: "Ler", icon: <BookOpen className="size-4" /> },
    ...(t.simulation ? [{ id: "simular", label: "Simular", icon: <SlidersHorizontal className="size-4" /> }] : []),
    { id: "quiz", label: "Quiz", icon: <Brain className="size-4" /> },
    ...(exs.length ? [{ id: "exercicios", label: "Exercícios", icon: <PencilLine className="size-4" /> }] : []),
    { id: "curiosidades", label: "Curiosidades", icon: <Lightbulb className="size-4" /> },
    ...(luaProbs.length || key in exemplos ? [{ id: "lua", label: "Lua", icon: <Code2 className="size-4" /> }] : []),
  ];

  // índice da aba Ler para a coluna da direita (só em tela muito larga); os ids ficam nas seções abaixo
  const toc: TocItem[] = [
    { id: "ler-preveja", label: "Antes de ler: preveja" },
    ...(t.historia ? [{ id: "ler-historia", label: "Como isso surgiu" }] : []),
    { id: "ler-mapa", label: "Mapa mental" },
    ...t.sections.map((sec, i) => ({ id: `ler-s${i + 1}`, label: sec.title })),
    { id: "ler-exemplos", label: "Exemplos resolvidos" },
    ...(t.commonMistakes.length ? [{ id: "ler-erros", label: "Erros comuns" }] : []),
  ];

  // Notebook largo (xl): lista de tópicos à esquerda. Tela muito larga (2xl, Full HD): índice da
  // leitura à direita. Abaixo disso, as duas viram gavetas laterais. O texto nunca passa de 48rem.
  return (
    <div className="xl:grid xl:grid-cols-[15rem_minmax(0,48rem)] xl:justify-center xl:gap-10 2xl:grid-cols-[16rem_minmax(0,48rem)_14rem] 2xl:gap-12">
    <TopicSidebar subject={s} current={t.slug} />
    {/* abaixo de xl, 8px a mais de cada lado: a aba das gavetas (20px) fica na margem, sem cobrir o texto */}
    <article className="min-w-0 space-y-4 max-xl:px-2">
      <VisitMarker k={key} />
      <header className="space-y-1">
        <Link href={`/${s.id}`} className={`text-xs font-medium ${subjectColor[s.id]}`}>
          {s.title} · tópico {index + 1}/{s.topics.length}
        </Link>
        <h1 className="text-2xl font-bold leading-tight">{t.title}</h1>
        <p className="text-sm text-muted-foreground"><Linha text={t.summary} /></p>
      </header>

      <LeituraProvider chave={key} meta={tempoLeitura(t)}>
      <TopicTabs tabs={tabs}>
        <TabsContent value="ler" forceMount className={keep}>
          <LeituraAviso />
          <Ouvir />
          <div data-leitura-texto className="space-y-4">
          <details className="rounded-lg border px-3 py-2 text-sm">
            <summary className="cursor-pointer font-medium">Ao final você deve conseguir…</summary>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {t.objectives.map((o) => (
                <li key={o}><Linha text={o} /></li>
              ))}
            </ul>
          </details>
          <AntesDeComecar subject={s} topic={t} />
          <section id="ler-preveja" className="scroll-mt-32 space-y-2">
            <H2>Antes de ler: preveja</H2>
            <Hook question={t.hook.question} answer={t.hook.answer} />
          </section>
          {t.historia && (
            <section id="ler-historia" className="scroll-mt-32 space-y-2">
              <H2>Como isso surgiu</H2>
              <HistoriaSlides h={t.historia} />
            </section>
          )}
          <section id="ler-mapa" className="scroll-mt-32 space-y-2">
            <H2>Mapa mental</H2>
            <p className="text-xs text-muted-foreground">Toque num nó para ver a nota; ± abre e fecha ramos.</p>
            <MindMap root={t.mindmap} />
          </section>
          <section data-ouvir className="space-y-4">
            <H2>Conteúdo</H2>
            {t.sections.map((sec, i) => (
              <div key={sec.title} id={`ler-s${i + 1}`} className="scroll-mt-32">
                <h3 className="font-semibold"><Linha text={sec.title} /></h3>
                <Md text={sec.body} className="text-[15px]" />
                {sec.pausa && <Pausa p={sec.pausa} />}
              </div>
            ))}
          </section>
          <section id="ler-exemplos" className="scroll-mt-32 space-y-3">
            <H2>Exemplos resolvidos</H2>
            <p className="text-xs text-muted-foreground">Tente o próximo passo de cabeça antes de revelar.</p>
            {t.workedExamples.map((ex, i) => (
              <WorkedExampleView key={i} n={i + 1} ex={ex} />
            ))}
            {t.commonMistakes.length > 0 && (
              <div id="ler-erros" data-ouvir className="scroll-mt-32 rounded-xl border border-bad/40 bg-bad/5 p-3">
                <h3 className="mb-1 flex items-center gap-2 font-semibold">
                  <AlertTriangle className="size-4 text-bad" /> Erros comuns
                </h3>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {t.commonMistakes.map((m) => (
                    <li key={m}><Linha text={m} /></li>
                  ))}
                </ul>
              </div>
            )}
          </section>
          </div>
          <NextTab from="ler" />
        </TabsContent>

        {t.simulation && (
          <TabsContent value="simular" className="space-y-3">
            <Trava>
            <div className="rounded-xl border-l-4 border-hl bg-hl/10 px-3 py-2">
              <div className="text-xs font-semibold uppercase text-muted-foreground">Desafio: preveja antes de mexer</div>
              <Md text={t.simulation.prompt} className="text-sm [&>p]:my-1" />
            </div>
            <SimulationSlot id={t.simulation.id} />
            {t.moreSimulations?.map((m) => (
              <div key={m.id} className="space-y-3 pt-3">
                <div className="rounded-xl border-l-4 border-hl bg-hl/10 px-3 py-2">
                  <div className="text-xs font-semibold uppercase text-muted-foreground">Outra simulação: preveja antes de mexer</div>
                  <Md text={m.prompt} className="text-sm [&>p]:my-1" />
                </div>
                <SimulationSlot id={m.id} />
              </div>
            ))}
            </Trava>
            <NextTab from="simular" />
          </TabsContent>
        )}

        <TabsContent value="quiz" forceMount className={keep}>
          <p className="text-xs text-muted-foreground">Responda sem olhar o conteúdo — lembrar é o que fixa. Erros voltam na Revisão.</p>
          <Trava>
            <Quiz questions={t.quiz} quizKey={key} />
          </Trava>
          <NextTab from="quiz" />
        </TabsContent>

        {exs.length > 0 && (
          <TabsContent value="exercicios" forceMount className={keep}>
            <p className="text-xs text-muted-foreground">Resolva no caderno e confira: digite o número ou marque o valor exato. A resolução abre passo a passo. Conta a primeira resposta: errou, o exercício volta hoje na Revisão; acertou, volta em alguns dias.</p>
            <Trava>
              {exs.map((ex, i) => (
                <ExerciseCard key={ex.id} ex={ex} n={i + 1} />
              ))}
            </Trava>
            <NextTab from="exercicios" />
          </TabsContent>
        )}

        <TabsContent value="curiosidades" className="space-y-4">
          <section className="space-y-2">
            <H2>Você sabia?</H2>
            <div className="grid gap-2 sm:grid-cols-2">
              {t.curiosities.map((c, i) => (
                <div key={c} className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-hl/10 to-transparent p-3 pl-12 text-sm">
                  <span className="absolute left-3 top-2.5 text-2xl font-black text-hl/60">{i + 1}</span>
                  <Linha text={c} />
                </div>
              ))}
            </div>
          </section>
          <section className="space-y-2">
            <H2>Onde isso aparece</H2>
            {t.applications.map((a) => (
              <div key={a.title} className="rounded-xl border p-3">
                <h3 className="flex items-center gap-2 font-medium">
                  <Wrench className="size-4 text-muted-foreground" />
                  {a.title}
                </h3>
                <Md text={a.text} className="text-sm" />
              </div>
            ))}
          </section>
          <NextTab from="curiosidades" />
        </TabsContent>

        {(luaProbs.length > 0 || key in exemplos) && (
          <TabsContent value="lua" className="space-y-2">
            {key in exemplos && <CartaoPlayground exemplo={key} texto="Um programa deste tópico que já roda: mude os números e veja o que acontece." />}
            {luaProbs.length > 0 && <p className="pt-2 text-xs text-muted-foreground">Transforme a conta em algoritmo. Monte com blocos (toque), veja a ideia em pseudocódigo ou escreva no editor.</p>}
            {luaProbs.map((p) => (
              <Link key={p.id} href={`/lua/${p.id}`} className="flex min-h-12 items-center gap-3 rounded-xl border p-3 hover:bg-accent/50">
                <SolvedMark id={p.id} />
                <span className="mr-auto text-sm font-medium">{p.title}</span>
                <Badge variant="outline">{"●".repeat(p.difficulty)}</Badge>
              </Link>
            ))}
          </TabsContent>
        )}
      </TopicTabs>
      </LeituraProvider>

      <nav className="grid grid-cols-2 gap-2 border-t pt-4">
        {prev ? (
          <Link href={`/${s.id}/${prev.slug}`} className="flex min-h-11 items-center gap-1 rounded-md px-2 py-1.5 text-left text-sm font-medium hover:bg-accent">
            <ChevronLeft className="size-4 shrink-0" />
            <span>{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link adiantado href={`/${s.id}/${next.slug}`} className="col-start-2 flex min-h-11 items-center justify-end gap-1 rounded-md px-2 py-1.5 text-right text-sm font-medium hover:bg-accent">
            <span>{next.title}</span>
            <ChevronRight className="size-4 shrink-0" />
          </Link>
        )}
      </nav>
    </article>
    <TopicToc items={toc} />
    <TopicDrawers topics={<TopicList subject={s} current={t.slug} />} toc={toc} />
    </div>
  );
}
