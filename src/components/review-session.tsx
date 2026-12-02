"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Question } from "@/content/types";
import { dueIds, recordAnswer, resetAll, today, useProgress } from "@/lib/progress";
import { QuestionCard } from "@/components/topic/question-card";
import { Button } from "@/components/ui/button";

type Item = { q: Question; from: string; href: string };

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

export function ReviewSession({ pool }: { pool: Item[] }) {
  const st = useProgress();
  const [session, setSession] = useState<Item[] | null>(null);
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const due = useMemo(() => new Set(dueIds(st)), [st]);
  const dueItems = pool.filter((p) => due.has(p.q.id));
  const unseen = pool.filter((p) => !st.cards[p.q.id]);

  if (!session) {
    return (
      <div className="space-y-3 rounded-xl border p-4">
        <p className="text-sm">
          <strong>{dueItems.length}</strong> vencidas · {unseen.length} nunca vistas · {Object.keys(st.cards).length} no baralho
        </p>
        <div className="flex flex-wrap gap-2">
          <Button disabled={!dueItems.length} onClick={() => (setSession(shuffle(dueItems, today()).slice(0, 20)), setI(0), setRight(0))}>
            Revisar vencidas
          </Button>
          <Button variant="secondary" disabled={!unseen.length} onClick={() => (setSession(shuffle(unseen, Date.now()).slice(0, 10)), setI(0), setRight(0))}>
            10 novas misturadas
          </Button>
        </div>
        {Object.keys(st.cards).length > 0 && (
          <button className="text-xs text-muted-foreground underline" onClick={() => confirm("Apagar todo o progresso local?") && resetAll()}>
            zerar progresso
          </button>
        )}
      </div>
    );
  }

  if (i >= session.length) {
    return (
      <div className="space-y-3 rounded-xl border p-4 text-center">
        <div className="text-3xl font-bold">
          {right}/{session.length}
        </div>
        <Button onClick={() => setSession(null)}>Voltar</Button>
      </div>
    );
  }

  const it = session[i];
  return (
    <div className="space-y-3 rounded-xl border p-3">
      <div className="flex justify-between text-xs text-muted-foreground">
        <Link href={it.href} className="underline-offset-2 hover:underline">
          {it.from}
        </Link>
        <span>
          {i + 1}/{session.length}
        </span>
      </div>
      <QuestionCard
        key={it.q.id + i}
        q={it.q}
        onAnswer={(ok) => {
          recordAnswer(it.q.id, ok);
          if (ok) setRight(right + 1);
        }}
        onNext={() => setI(i + 1)}
      />
    </div>
  );
}
