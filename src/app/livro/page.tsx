import type { Metadata } from "next";
import { subjects } from "@/content/registry";
import { ListaReferencias } from "@/components/referencia-abnt";
import { categorias } from "@/content/categorias";
import { exercises } from "@/content/exercises";
import type { Subject, Topic } from "@/content/types";
import { Linha, Md } from "@/lib/md";
import { Hook } from "@/components/topic/hook";
import { HistoriaSlides } from "@/components/topic/historia";
import { MindMap } from "@/components/topic/mind-map";
import { WorkedExampleView } from "@/components/topic/worked-example";
import { Lembretes, TopicosAntes } from "@/components/topic/antes";
import { Pausa } from "@/components/topic/pausa";
import { Quiz } from "@/components/topic/quiz";
import { ExerciseCard } from "@/components/topic/exercise-card";
import { SimulationSlot } from "@/components/sims/slot";
import { LeitorLivro, type PaginaLivro } from "@/components/livro/leitor-livro";

export const metadata: Metadata = { title: "Modo livro" };

// O site inteiro como um livro: capa, sumário, uma parte por matéria e as referências no fim.
// Cada informação é uma página: abertura do tópico, como surgiu, mapa, cada seção, cada exemplo, erros comuns,
// cada simulação, quiz, exercícios, curiosidades e aplicações. Os problemas em Lua ficam de fora.

const ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

/** Tópicos na ordem das unidades, que é a ordem das aulas. */
function topicosEmOrdem(s: Subject): { topic: Topic; unidade: number }[] {
  const porSlug = new Map(s.topics.map((t) => [t.slug, t]));
  return s.units.flatMap((u) => u.topics.map((slug) => ({ topic: porSlug.get(slug)!, unidade: u.n })).filter((x) => x.topic));
}

function Titulo({ sobre, children }: { sobre?: string; children: React.ReactNode }) {
  return (
    <header className="space-y-1">
      {sobre && <p className="text-sm text-muted-foreground">{sobre}</p>}
      <h2 className="font-serif text-2xl font-semibold leading-tight">{children}</h2>
    </header>
  );
}

/** Páginas de um tópico, cada uma com um pedaço da informação. */
function paginasDoTopico(s: Subject, t: Topic, n: number, unidade: number, parte: string): PaginaLivro[] {
  const base = `${s.id}/${t.slug}`;
  const corrido = `${parte}, ${s.short}. ${t.title}`;
  const exs = exercises[base] ?? [];
  const sims = [...(t.simulation ? [t.simulation] : []), ...(t.moreSimulations ?? [])];
  // simulação e mapa mental rolam dentro da folha: cortar o gráfico longe dos controles estraga os dois
  const pag = (sufixo: string, conteudo: React.ReactNode): PaginaLivro => ({ id: sufixo ? `${base}/${sufixo}` : base, corrido, conteudo, rolagem: /^(sim\d+|mapa)$/.test(sufixo) });

  return [
    pag(
      "",
      <>
        <Titulo sobre={`Tópico ${n} de ${s.short}, unidade ${unidade}`}>{t.title}</Titulo>
        <p className="text-muted-foreground"><Linha text={t.summary} /></p>
        <section className="space-y-1">
          <h3 className="font-semibold">Ao final você deve conseguir</h3>
          <ul className="list-disc space-y-1 pl-5 text-[15px]">
            {t.objectives.map((o) => (
              <li key={o}><Linha text={o} /></li>
            ))}
          </ul>
        </section>
        <section className="space-y-1 text-[15px]">
          <h3 className="font-semibold">Antes de começar: o que é bom lembrar</h3>
          <TopicosAntes subject={s} topic={t} className="text-muted-foreground" />
          <Lembretes itens={t.antes} />
        </section>
        <section className="space-y-2">
          <h3 className="font-semibold">Antes de ler: preveja</h3>
          <Hook question={t.hook.question} answer={t.hook.answer} />
        </section>
      </>,
    ),
    ...(t.historia
      ? [
          pag(
            "historia",
            <>
              <Titulo sobre={t.title}>Como isso surgiu</Titulo>
              <HistoriaSlides h={t.historia} />
            </>,
          ),
        ]
      : []),
    pag(
      "mapa",
      <>
        <Titulo sobre={t.title}>Mapa mental</Titulo>
        <p className="text-sm text-muted-foreground">Toque num nó para ver a nota; ± abre e fecha ramos.</p>
        <MindMap root={t.mindmap} />
      </>,
    ),
    ...t.sections.map((sec, k) =>
      pag(
        `s${k + 1}`,
        <>
          <Titulo sobre={t.title}>{sec.title}</Titulo>
          <Md text={sec.body} className="text-[15px]" />
          {sec.pausa && <Pausa p={sec.pausa} />}
        </>,
      ),
    ),
    ...t.workedExamples.map((ex, k) =>
      pag(
        `ex${k + 1}`,
        <>
          <Titulo sobre={t.title}>Exemplo resolvido {k + 1}</Titulo>
          <p className="text-sm text-muted-foreground">Tente o próximo passo de cabeça antes de revelar.</p>
          <WorkedExampleView n={k + 1} ex={ex} />
        </>,
      ),
    ),
    ...(t.commonMistakes.length
      ? [
          pag(
            "erros",
            <>
              <Titulo sobre={t.title}>Erros comuns</Titulo>
              <ul className="list-disc space-y-2 pl-5 text-[15px]">
                {t.commonMistakes.map((m) => (
                  <li key={m}><Linha text={m} /></li>
                ))}
              </ul>
            </>,
          ),
        ]
      : []),
    ...sims.map((sim, k) =>
      pag(
        `sim${k + 1}`,
        <>
          <Titulo sobre={t.title}>{sims.length > 1 ? `Simulação ${k + 1}` : "Simulação"}</Titulo>
          <div className="rounded-md border-l-4 border-hl bg-hl/10 px-3 py-2">
            <p className="text-sm font-semibold">Preveja antes de mexer</p>
            <Md text={sim.prompt} className="text-sm [&>p]:my-1" />
          </div>
          <SimulationSlot id={sim.id} />
        </>,
      ),
    ),
    pag(
      "quiz",
      <>
        <Titulo sobre={t.title}>Quiz</Titulo>
        <p className="text-sm text-muted-foreground">Responda sem voltar as páginas: lembrar é o que fixa. Erros voltam na Revisão.</p>
        <Quiz questions={t.quiz} quizKey={base} />
      </>,
    ),
    ...(exs.length
      ? [
          pag(
            "exercicios",
            <>
              <Titulo sobre={t.title}>Exercícios</Titulo>
              <p className="text-sm text-muted-foreground">Resolva no caderno e confira: digite o número ou marque o valor exato. A resolução abre passo a passo.</p>
              {exs.map((ex, k) => (
                <ExerciseCard key={ex.id} ex={ex} n={k + 1} />
              ))}
            </>,
          ),
        ]
      : []),
    pag(
      "curiosidades",
      <>
        <Titulo sobre={t.title}>Você sabia?</Titulo>
        <ol className="list-decimal space-y-2 pl-5 text-[15px]">
          {t.curiosities.map((c) => (
            <li key={c}><Linha text={c} /></li>
          ))}
        </ol>
      </>,
    ),
    pag(
      "aplicacoes",
      <>
        <Titulo sobre={t.title}>Onde isso aparece</Titulo>
        {t.applications.map((a) => (
          <section key={a.title} className="space-y-1">
            <h3 className="font-semibold">{a.title}</h3>
            <Md text={a.text} className="text-[15px]" />
          </section>
        ))}
      </>,
    ),
  ];
}

export default function Livro() {
  const partes = subjects.map((s, k) => ({ s, parte: `Parte ${ROMANOS[k]}`, topicos: topicosEmOrdem(s) }));

  // corpo do livro primeiro, para o sumário saber o número de cada página
  const miolo: PaginaLivro[] = partes.flatMap(({ s, parte, topicos }) => [
    { id: s.id, corrido: `${parte}, ${s.short}`, conteudo: null as React.ReactNode },
    ...topicos.flatMap(({ topic, unidade }, n) => paginasDoTopico(s, topic, n + 1, unidade, parte)),
  ]);
  const refs: PaginaLivro[] = partes.map(({ s, parte }) => ({
    id: `referencias/${s.id}`,
    corrido: `Referências, ${s.short}`,
    conteudo: (
      <>
        <Titulo sobre={`Referências da ${parte}`}>{s.title}</Titulo>
        <p className="text-sm text-muted-foreground">Por motivos legais, não usei os materiais disponibilizados pelos professores da turma, como slides, listas, provas e notas de aula: só as obras da bibliografia abaixo. O texto foi escrito por mim, com ajuda de IA, a partir delas, sem copiar trechos. A divisão em unidades segue o programa público da disciplina no SIGAA.</p>
        <ListaReferencias referencias={s.referencias} className="text-[15px]" />
      </>
    ),
  }));

  // capa e sumário entram antes: o número da página é a posição + 1
  const ANTES = 2;
  const numero = (id: string) => ANTES + miolo.findIndex((p) => p.id === id) + 1;
  const numeroRef = (id: string) => ANTES + miolo.length + refs.findIndex((p) => p.id === id) + 1;
  const totalTopicos = partes.reduce((n, p) => n + p.topicos.length, 0);

  // abertura de cada parte: a matéria e o sumário dela
  for (const { s, parte, topicos } of partes) {
    const pg = miolo.find((p) => p.id === s.id)!;
    pg.conteudo = (
      <>
        <header className="space-y-2 border-b pb-4">
          <p className="text-sm text-muted-foreground">{parte}</p>
          <h2 className="font-serif text-3xl font-semibold leading-tight">{s.title}</h2>
          <p className="text-sm text-muted-foreground">
            {s.code}, {categorias[s.category].nome.toLowerCase()}, cursada em 2026.2
          </p>
        </header>
        <p className="text-[15px]">{s.description}</p>
        {s.units
          .filter((u) => u.topics.length)
          .map((u) => (
            <section key={u.n} className="space-y-1">
              <h3 className="font-semibold">
                Unidade {u.n}, {u.title}
              </h3>
              <ul className="space-y-1 text-[15px]">
                {topicos
                  .filter((x) => x.unidade === u.n)
                  .map(({ topic }) => (
                    <li key={topic.slug} className="flex items-baseline gap-2">
                      <a href={`#${s.id}/${topic.slug}`} className="hover:underline">
                        {topic.title}
                      </a>
                      <span className="flex-1 border-b border-dotted border-border" aria-hidden />
                      <span className="tabular-nums text-muted-foreground">{numero(`${s.id}/${topic.slug}`)}</span>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
      </>
    );
  }

  const capa: PaginaLivro = {
    id: "capa",
    corrido: "",
    conteudo: (
      <div className="flex min-h-full flex-col justify-between gap-6">
        <div className="space-y-3 pt-2">
          <h1 className="text-4xl leading-tight sm:text-5xl">Caderno do Davi</h1>
          <p className="text-lg text-muted-foreground">Anotações de estudo das matérias de 2026.2, Ciências e Tecnologia, ECT/UFRN</p>
        </div>
        <dl className="grid grid-cols-3 gap-4 border-y py-4 text-sm">
          <div>
            <dt className="text-muted-foreground">matérias</dt>
            <dd className="text-2xl font-semibold tabular-nums">{partes.length}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">tópicos</dt>
            <dd className="text-2xl font-semibold tabular-nums">{totalTopicos}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">páginas</dt>
            <dd className="text-2xl font-semibold tabular-nums">{ANTES + miolo.length + refs.length}</dd>
          </div>
        </dl>
        <div className="space-y-2 text-sm">
          <p className="font-medium">Davi dos Santos Passos</p>
          <p className="text-muted-foreground">
            Caderno pessoal, escrito com ajuda de inteligência artificial; pode ter erros. Não é material oficial da UFRN e não usa
            slides, listas nem provas dos professores. Use as setas, o arrasto para o lado ou os botões de baixo para virar a página; o ícone
            pequeno no alto, à direita, muda o formato da folha.
          </p>
        </div>
      </div>
    ),
  };

  const sumario: PaginaLivro = {
    id: "sumario",
    corrido: "Sumário",
    conteudo: (
      <>
        <Titulo>Sumário</Titulo>
        <ol className="space-y-4">
          {partes.map(({ s, parte, topicos }) => (
            <li key={s.id} className="space-y-1">
              <p className="flex items-baseline gap-2 font-semibold">
                <a href={`#${s.id}`} className="hover:underline">
                  {parte}. {s.title}
                </a>
                <span className="flex-1 border-b border-dotted border-border" aria-hidden />
                <span className="tabular-nums">{numero(s.id)}</span>
              </p>
              <ol className="space-y-0.5 pl-4 text-[15px]">
                {topicos.map(({ topic }) => (
                  <li key={topic.slug} className="flex items-baseline gap-2">
                    <a href={`#${s.id}/${topic.slug}`} className="hover:underline">
                      {topic.title}
                    </a>
                    <span className="flex-1 border-b border-dotted border-border" aria-hidden />
                    <span className="tabular-nums text-muted-foreground">{numero(`${s.id}/${topic.slug}`)}</span>
                  </li>
                ))}
              </ol>
            </li>
          ))}
          <li className="space-y-1">
            <p className="flex items-baseline gap-2 font-semibold">
              <a href={`#${refs[0].id}`} className="hover:underline">
                Referências
              </a>
              <span className="flex-1 border-b border-dotted border-border" aria-hidden />
              <span className="tabular-nums">{numeroRef(refs[0].id)}</span>
            </p>
          </li>
        </ol>
      </>
    ),
  };

  return <LeitorLivro paginas={[capa, sumario, ...miolo, ...refs]} />;
}
