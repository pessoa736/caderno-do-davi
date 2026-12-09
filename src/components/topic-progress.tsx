"use client";
import { useProgress } from "@/lib/progress";
import { CheckCircle2, Circle } from "lucide-react";

/**
 * Pequeno indicador: quiz ≥ 80% = tópico dominado. Os problemas em Lua são opcionais e não entram aqui
 * (nem no cartão da matéria): ficam na própria aba Lua do tópico.
 */
export function TopicProgress({ k }: { k: string }) {
  const s = useProgress();
  const q = s.quizBest[k];
  const done = (q ?? 0) >= 0.8;
  return (
    <span className="flex shrink-0 items-center gap-2 whitespace-nowrap text-xs text-muted-foreground">
      {q !== undefined && <span>quiz {Math.round(q * 100)}%</span>}
      {done ? <CheckCircle2 className="size-4 text-ok" /> : <Circle className="size-4 opacity-40" />}
    </span>
  );
}
