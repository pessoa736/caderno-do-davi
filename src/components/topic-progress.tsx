"use client";
import { useProgress } from "@/lib/progress";
import { CheckCircle2, Circle } from "lucide-react";

/** Pequeno indicador: quiz ≥ 80% e todos os problemas resolvidos = tópico dominado. */
export function TopicProgress({ k, problemIds }: { k: string; problemIds: string[] }) {
  const s = useProgress();
  const q = s.quizBest[k];
  const solved = problemIds.filter((p) => s.solved[p]).length;
  const done = (q ?? 0) >= 0.8 && solved === problemIds.length;
  return (
    <span className="flex shrink-0 items-center gap-2 whitespace-nowrap text-xs text-muted-foreground">
      {q !== undefined && <span>quiz {Math.round(q * 100)}%</span>}
      {problemIds.length > 0 && (
        <span>
          Lua {solved}/{problemIds.length}
        </span>
      )}
      {done ? <CheckCircle2 className="size-4 text-ok" /> : <Circle className="size-4 opacity-40" />}
    </span>
  );
}
