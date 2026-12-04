"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Question } from "@/content/types";
import { dueIds, recordAnswer, resetAll, today, useProgress } from "@/lib/progress";
import { QuestionCard } from "@/components/topic/question-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ReviewItem = { q: Question; from: string; href: string; subject: string; unit: number };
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

/** Botão de filtro que liga e desliga. */
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn("min-h-9 rounded-full border px-3 py-1 text-left text-sm transition-colors", on ? "border-foreground bg-foreground text-background" : "hover:bg-accent")}
    >
      {children}
    </button>
  );
}

const toggle = <T,>(set: Set<T>, v: T) => {
  const n = new Set(set);
  if (n.has(v)) n.delete(v);
  else n.add(v);
  return n;
};

/**
 * Revisão com recorte: matérias × unidades. Conjunto vazio = todas.
 * - todas as matérias + todas as unidades: revisão geral
 * - uma matéria + algumas unidades: revisão dentro da matéria
 * - todas as matérias + a unidade N: a unidade N de todas as matérias
 * O recorte não é salvo (ROADMAP F.2): vale até recarregar. Links como
 * /revisao?materia=calculo-2&unidade=3 abrem a página com o recorte pronto.
 */
export function ReviewSession({ pool, subjects }: { pool: ReviewItem[]; subjects: ReviewSubject[] }) {
  const st = useProgress();
  const [mat, setMat] = useState<Set<string>>(new Set());
  const [uni, setUni] = useState<Set<number>>(new Set());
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
  }, [subjects]);

  // unidades oferecidas: as das matérias escolhidas (ou de todas)
  const visiveis = mat.size ? subjects.filter((s) => mat.has(s.id)) : subjects;
  const unidades = [...new Set(visiveis.flatMap((s) => s.units.map((u) => u.n)))].sort((a, b) => a - b);
  const unica = mat.size === 1 ? visiveis[0] : null;
  const uniValidas = new Set([...uni].filter((n) => unidades.includes(n)));

  const scope = pool.filter((p) => (!mat.size || mat.has(p.subject)) && (!uniValidas.size || uniValidas.has(p.unit)));
  const due = useMemo(() => new Set(dueIds(st)), [st]);
  const dueItems = scope.filter((p) => due.has(p.q.id));
  const unseen = scope.filter((p) => !st.cards[p.q.id]);
  const seen = scope.map((p) => st.cards[p.q.id]).filter(Boolean);
  const nSeen = seen.reduce((a, c) => a + c.seen, 0);
  const acerto = nSeen ? Math.round((100 * seen.reduce((a, c) => a + c.right, 0)) / nSeen) : null;

  const lista = (ns: number[]) => (ns.length > 1 ? `${ns.slice(0, -1).join(", ")} e ${ns.at(-1)}` : String(ns[0]));
  const rotulo =
    (mat.size ? visiveis.map((s) => s.short).join(", ") : "Todas as matérias") +
    (uniValidas.size ? `, ${uniValidas.size > 1 ? "unidades" : "unidade"} ${lista([...uniValidas].sort((a, b) => a - b))}` : "");

  const start = (items: ReviewItem[]) => {
    setSession(items);
    setI(0);
    setWrong([]);
    window.scrollTo({ top: 0 });
  };

  if (!session) {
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
                <Chip key={s.id} on={mat.has(s.id)} onClick={() => setMat(toggle(mat, s.id))}>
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
                  <Chip key={n} on={uniValidas.has(n)} onClick={() => setUni(toggle(uniValidas, n))}>
                    Unidade {n}
                    {t ? `: ${t}` : ""}
                  </Chip>
                );
              })}
            </div>
          </div>
          <p className="border-t pt-3 text-sm" aria-live="polite">
            <span className="text-muted-foreground">{rotulo}:</span> <strong>{scope.length}</strong> questões, <strong>{dueItems.length}</strong>{" "}
            {dueItems.length === 1 ? "vence" : "vencem"} hoje, {unseen.length} nunca vistas
            {acerto !== null && <>, {acerto}% de acerto no que já respondeu</>}.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button disabled={!scope.length} onClick={() => start(shuffle(scope, Date.now()).slice(0, 20))}>
              Revisão geral: {Math.min(20, scope.length)} questões
            </Button>
            <Button variant="secondary" disabled={!dueItems.length} onClick={() => start(shuffle(dueItems, today()).slice(0, 20))}>
              Só as que vencem hoje{dueItems.length ? ` (${Math.min(20, dueItems.length)})` : ""}
            </Button>
            <Button variant="secondary" disabled={!unseen.length} onClick={() => start(shuffle(unseen, Date.now()).slice(0, 10))}>
              Só novas{unseen.length ? ` (${Math.min(10, unseen.length)})` : ""}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            A revisão geral sorteia do recorte inteiro, vistas ou não, com as matérias misturadas. Toda resposta conta para a fila: errou, a
            questão volta hoje; acertou, ela demora mais para voltar.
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
      <QuestionCard
        key={it.q.id + i}
        q={it.q}
        onAnswer={(ok) => {
          recordAnswer(it.q.id, ok);
          if (!ok) setWrong((w) => [...w, it]);
        }}
        onNext={() => setI(i + 1)}
      />
    </div>
  );
}
