"use client";
import Link from "next/link";
import { useProgress } from "@/lib/progress";
import { ChevronRight } from "lucide-react";

export interface TopicRef {
  key: string; // "<matéria>/<slug>", a mesma chave do progresso
  title: string;
  lua: string[]; // problemas com versão Lua: entram na conta de "dominado"
}

/**
 * Progresso de uma matéria no cartão da home, lido do localStorage deste navegador.
 * Dominado segue a mesma regra do TopicProgress: quiz com 80% ou mais e todos os problemas Lua resolvidos.
 * Antes de hidratar, o estado é vazio: a barra aparece zerada e a linha "Continuar" some.
 */
export function SubjectProgress({ topics, barClass }: { topics: TopicRef[]; barClass: string }) {
  const s = useProgress();
  const done = topics.filter((t) => (s.quizBest[t.key] ?? 0) >= 0.8 && t.lua.every((p) => s.solved[p])).length;
  const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;
  // último tópico aberto desta matéria, para retomar de onde parou
  const last = topics
    .filter((t) => s.visited[t.key])
    .sort((a, b) => s.visited[b.key] - s.visited[a.key])[0];
  return (
    <div className="space-y-2">
      <div className="space-y-1">
        <div
          className="h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={topics.length}
          aria-valuenow={done}
          aria-label="Tópicos dominados"
        >
          <div className={`h-full rounded-full ${barClass}`} style={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs text-muted-foreground">
          {done} de {topics.length} {topics.length === 1 ? "tópico dominado" : "tópicos dominados"}
        </p>
      </div>
      {last && (
        // fica acima do link que cobre o cartão inteiro
        <Link
          href={`/${last.key}`}
          className="relative z-10 flex min-h-9 items-center gap-1 rounded-md text-sm font-medium underline-offset-2 hover:underline"
        >
          <span className="text-muted-foreground">Continuar:</span>
          <span className="truncate">{last.title}</span>
          <ChevronRight className="size-4 shrink-0" />
        </Link>
      )}
    </div>
  );
}
