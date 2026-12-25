"use client";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@/components/ui/link";
import type { Question } from "@/content/types";
import type { Exercise } from "@/content/exercises";
import { dueIds, recordAnswer, resetAll, today, useProgress } from "@/lib/progress";
import { QuestionCard } from "@/components/topic/question-card";
import { ExerciseCard } from "@/components/topic/exercise-card";
import { Button } from "@/components/ui/button";
import { Chip, alternar } from "@/components/ui/chip";

type De = { from: string; href: string; subject: string; unit: number };
/** Agrupado por tópico para não repetir o endereço em cada questão: a página cai de tamanho. */
export type TopicoDaRevisao = De & { questoes: Question[]; exercicios: string[] };
export type ReviewItem = De & { id: string } & ({ tipo: "questao"; q: Question } | { tipo: "exercicio" });
export type ReviewSubject = { id: string; short: string; color: string; units: { n: number; title: string }[] };

function shuffle<T>(a: T[], seed: number): T[] {
  const r = [...a];
  let s = seed;
  for (let i = r.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const j = s % (i + 1);
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

type Tipo = "questao" | "exercicio";
const NOMES: Record<Tipo, [string, string]> = { questao: ["questão", "questões"], exercicio: ["exercício", "exercícios"] };
/** Quantos de cada entram numa sessão: exercício pede papel e tempo, então vêm poucos. */
const LOTES = {
  geral: { so: { questao: 20, exercicio: 5 }, juntos: { questao: 15, exercicio: 3 } },
  vencem: { so: { questao: 20, exercicio: 5 }, juntos: { questao: 20, exercicio: 5 } },
  novas: { so: { questao: 10, exercicio: 3 }, juntos: { questao: 8, exercicio: 2 } },
} as const;

/** "15 questões e 3 exercícios", sem o que for zero. */
function contagem(n: Record<Tipo, number>): string {
  const partes = (["questao", "exercicio"] as const).filter((t) => n[t]).map((t) => `${n[t]} ${NOMES[t][n[t] === 1 ? 0 : 1]}`);
  return partes.join(" e ") || "nada";
}
const porTipo = (itens: ReviewItem[]): Record<Tipo, number> => {
  const q = itens.filter((x) => x.tipo === "questao").length;
  return { questao: q, exercicio: itens.length - q };
};

/**
 * Revisão com recorte: matérias × unidades. Conjunto vazio = todas.
 * - todas as matérias + todas as unidades: revisão geral
 * - uma matéria + algumas unidades: revisão dentro da matéria
 * - todas as matérias + a unidade N: a unidade N de todas as matérias
 * E o que entra: questões (o padrão), exercícios de papel, ou os dois.
 * O recorte não é salvo (ROADMAP F.2): vale até recarregar. Links como
 * /revisao?materia=calculo-2&unidade=3&tipo=exercicios abrem a página com o recorte pronto.
 */
export function ReviewSession({ topicos, subjects }: { topicos: TopicoDaRevisao[]; subjects: ReviewSubject[] }) {
  const st = useProgress();
  const [mat, setMat] = useState<Set<string>>(new Set());
  const [uni, setUni] = useState<Set<number>>(new Set());
  const [tipos, setTipos] = useState<Set<Tipo>>(new Set(["questao"]));
  const [banco, setBanco] = useState<Map<string, Exercise> | null>(null); // texto dos exercícios, baixado quando precisa
  const [baixando, setBaixando] = useState<"" | "sim" | "falhou">("");
  const [session, setSession] = useState<ReviewItem[] | null>(null);
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<ReviewItem[]>([]);

  // recorte vindo do link (?materia=a,b&unidade=1,2): lido uma vez, não é gravado de volta
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const m = (p.get("materia") ?? "").split(",").filter((x) => subjects.some((s) => s.id === x));
    const u = (p.get("unidade") ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0);
    if (m.length) setMat(new Set(m));
    if (u.length) setUni(new Set(u));
    const t = p.get("tipo");
    if (t === "exercicios") setTipos(new Set(["exercicio"]));
    if (t === "tudo") setTipos(new Set(["questao", "exercicio"]));
  }, [subjects]);

  // unidades oferecidas: as das matérias escolhidas (ou de todas)
  const visiveis = mat.size ? subjects.filter((s) => mat.has(s.id)) : subjects;
  const unidades = [...new Set(visiveis.flatMap((s) => s.units.map((u) => u.n)))].sort((a, b) => a - b);
  const unica = mat.size === 1 ? visiveis[0] : null;
  const uniValidas = new Set([...uni].filter((n) => unidades.includes(n)));

  const doTopico = topicos.filter((p) => (!mat.size || mat.has(p.subject)) && (!uniValidas.size || uniValidas.has(p.unit)));
  const due = useMemo(() => new Set(dueIds(st)), [st]);
  const doRecorte: Record<Tipo, ReviewItem[]> = {
    questao: doTopico.flatMap(({ questoes, exercicios: _, ...de }) => questoes.map((q) => ({ tipo: "questao" as const, id: q.id, q, ...de }))),
    exercicio: doTopico.flatMap(({ questoes: _, exercicios, ...de }) => exercicios.map((id) => ({ tipo: "exercicio" as const, id, ...de }))),
  };
  const vencemDe = (t: Tipo) => doRecorte[t].filter((p) => due.has(p.id)).length;
  const scope = [...(tipos.has("questao") ? doRecorte.questao : []), ...(tipos.has("exercicio") ? doRecorte.exercicio : [])];
  const dueItems = scope.filter((p) => due.has(p.id));
  const unseen = scope.filter((p) => !st.cards[p.id]);
  const seen = scope.map((p) => st.cards[p.id]).filter(Boolean);
  const nSeen = seen.reduce((a, c) => a + c.seen, 0);
  const acerto = nSeen ? Math.round((100 * seen.reduce((a, c) => a + c.right, 0)) / nSeen) : null;

  const lista = (ns: number[]) => (ns.length > 1 ? `${ns.slice(0, -1).join(", ")} e ${ns.at(-1)}` : String(ns[0]));
  const rotulo =
    (mat.size ? visiveis.map((s) => s.short).join(", ") : "Todas as matérias") +
    (uniValidas.size ? `, ${uniValidas.size > 1 ? "unidades" : "unidade"} ${lista([...uniValidas].sort((a, b) => a - b))}` : "");

  /** Sorteia o lote de uma sessão e diz quantos de cada tipo entram. */
  const lote = (qual: keyof typeof LOTES, itens: ReviewItem[]) => {
    const max = LOTES[qual][tipos.size > 1 ? "juntos" : "so"];
    const n = porTipo(itens);
    const cabe = { questao: Math.min(max.questao, n.questao), exercicio: Math.min(max.exercicio, n.exercicio) };
    const sorteia = (seed: number) =>
      shuffle(
        (["questao", "exercicio"] as const).flatMap((t) => shuffle(itens.filter((x) => x.tipo === t), seed).slice(0, cabe[t])),
        seed + 1,
      );
    return { rotulo: contagem(cabe), vazio: !itens.length, sorteia };
  };

  const start = async (items: ReviewItem[]) => {
    if (!banco && items.some((x) => x.tipo === "exercicio")) {
      setBaixando("sim");
      try {
        const m = await import("@/content/exercises");
        setBanco(new Map(Object.values(m.exercises).flat().map((e) => [e.id, e])));
        setBaixando("");
      } catch {
        setBaixando("falhou"); // sem internet: fica no recorte e avisa
        return;
      }
    }
    setSession(items);
    setI(0);
    setWrong([]);
    window.scrollTo({ top: 0 });
  };

  if (!session) {
    const geral = lote("geral", scope), vencem = lote("vencem", dueItems), novas = lote("novas", unseen);
    const trocaTipo = (t: Tipo) => {
      const n = alternar(tipos, t);
      if (n.size) setTipos(n); // sem nenhum dos dois não há o que revisar
    };
    return (
      <div className="space-y-4">
        <section className="space-y-4 rounded-xl border p-4" aria-label="O que revisar">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold">Matérias</h2>
            <div className="flex flex-wrap gap-2">
              <Chip on={!mat.size} onClick={() => setMat(new Set())}>
                Todas
              </Chip>
              {subjects.map((s) => (
                <Chip key={s.id} on={mat.has(s.id)} onClick={() => setMat(alternar(mat, s.id))}>
                  <span className={mat.has(s.id) ? "" : s.color}>{s.short}</span>
                </Chip>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-semibold">{unica ? `Unidades de ${unica.short}` : "Unidades, em cada matéria escolhida"}</h2>
            <div className="flex flex-wrap gap-2">
              <Chip on={!uniValidas.size} onClick={() => setUni(new Set())}>
                Todas
              </Chip>
              {unidades.map((n) => {
                const t = unica?.units.find((u) => u.n === n)?.title;
                return (
                  <Chip key={n} on={uniValidas.has(n)} onClick={() => setUni(alternar(uniValidas, n))}>
                    Unidade {n}
                    {t ? `: ${t}` : ""}
                  </Chip>
                );
              })}
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-semibold">O que entra</h2>
            <div className="flex flex-wrap gap-2">
              {(["questao", "exercicio"] as const).map((t) => (
                <Chip key={t} on={tipos.has(t)} onClick={() => trocaTipo(t)}>
                  {t === "questao" ? "Questões do quiz" : "Exercícios de papel"}
                  {!tipos.has(t) && vencemDe(t) > 0 && ` (${vencemDe(t)} ${vencemDe(t) === 1 ? "vence" : "vencem"} hoje)`}
                </Chip>
              ))}
            </div>
          </div>
          <p className="border-t pt-3 text-sm" aria-live="polite">
            <span className="text-muted-foreground">{rotulo}:</span> <strong>{contagem(porTipo(scope))}</strong>. Hoje{" "}
            {dueItems.length === 1 ? "vence" : "vencem"} <strong>{dueItems.length}</strong>, e {unseen.length} você nunca fez
            {acerto !== null && <>. Acerto no que já respondeu: {acerto}%</>}.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button disabled={geral.vazio || baixando === "sim"} onClick={() => start(geral.sorteia(Date.now()))}>
              Revisão geral: {geral.rotulo}
            </Button>
            <Button variant="secondary" disabled={vencem.vazio || baixando === "sim"} onClick={() => start(vencem.sorteia(today()))}>
              {vencem.vazio ? "Nada vence hoje" : `O que vence hoje: ${vencem.rotulo}`}
            </Button>
            <Button variant="secondary" disabled={novas.vazio || baixando === "sim"} onClick={() => start(novas.sorteia(Date.now()))}>
              {novas.vazio ? "Nada novo" : `Só o que é novo: ${novas.rotulo}`}
            </Button>
          </div>
          {baixando && (
            <p role="status" className="text-sm text-muted-foreground">
              {baixando === "sim" ? "Baixando os exercícios…" : "Não deu para baixar os exercícios. Confira a internet e tente de novo."}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            A revisão geral sorteia do recorte inteiro, com as matérias misturadas. Toda resposta conta para a fila: errou, volta hoje;
            acertou, demora mais para voltar. {tipos.has("exercicio") && "Exercício pede papel e tempo, então vêm poucos por vez."}
          </p>
        </section>
        <p className="flex flex-wrap gap-x-4 text-xs text-muted-foreground">
          <Link href="/progresso" className="underline">
            Salvar ou carregar o progresso
          </Link>
          {Object.keys(st.cards).length > 0 && (
            <button className="underline" onClick={() => confirm("Apagar todo o progresso local?") && resetAll()}>
              zerar progresso
            </button>
          )}
        </p>
      </div>
    );
  }

  if (i >= session.length) {
    // tópicos das questões erradas, sem repetir, para voltar a estudar
    const voltar = [...new Map(wrong.map((w) => [w.href, w])).values()];
    return (
      <div className="space-y-4 rounded-xl border p-4">
        <div className="text-center">
          <div className="text-3xl font-bold">
            {session.length - wrong.length}/{session.length}
          </div>
          <p className="text-sm text-muted-foreground">{rotulo}</p>
        </div>
        {voltar.length > 0 && (
          <div className="space-y-1 text-sm">
            <p className="font-medium">Vale reler:</p>
            <ul className="list-disc space-y-0.5 pl-5">
              {voltar.map((w) => (
                <li key={w.href}>
                  <Link href={w.href} className="underline underline-offset-2">
                    {w.from}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex justify-center">
          <Button onClick={() => setSession(null)}>Voltar ao recorte</Button>
        </div>
      </div>
    );
  }

  const it = session[i];
  return (
    <div className="space-y-3 rounded-xl border p-3">
      <div className="flex items-start justify-between gap-3 text-xs text-muted-foreground">
        <Link href={it.href} className="underline-offset-2 hover:underline">
          {it.from}
        </Link>
        <span className="flex shrink-0 items-center gap-3">
          {i + 1}/{session.length}
          <button type="button" className="underline" onClick={() => setSession(null)}>
            encerrar
          </button>
        </span>
      </div>
      {it.tipo === "questao" ? (
        <QuestionCard
          key={it.id + i}
          q={it.q}
          onAnswer={(ok) => {
            recordAnswer(it.id, ok);
            if (!ok) setWrong((w) => [...w, it]);
          }}
          onNext={() => setI(i + 1)}
        />
      ) : (
        // o exercício grava a própria resposta na fila, aqui e na página do tópico
        <ExerciseCard
          key={it.id + i}
          ex={banco!.get(it.id)!}
          n={session.slice(0, i + 1).filter((x) => x.tipo === "exercicio").length}
          onAnswer={(ok) => {
            if (!ok) setWrong((w) => [...w, it]);
          }}
          onNext={() => setI(i + 1)}
        />
      )}
    </div>
  );
}
