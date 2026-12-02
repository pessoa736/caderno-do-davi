"use client";
import { useState } from "react";
import type { WorkedExample } from "@/content/types";
import { Md } from "@/lib/md";
import { Button } from "@/components/ui/button";

export function WorkedExampleView({ ex, n }: { ex: WorkedExample; n: number }) {
  const [shown, setShown] = useState(0);
  const done = shown >= ex.steps.length;
  return (
    <div className="space-y-2 rounded-xl border p-3">
      <div className="text-xs font-semibold uppercase text-muted-foreground">Exemplo {n}</div>
      <Md text={ex.statement} className="text-sm" />
      <ol className="space-y-2">
        {ex.steps.slice(0, shown).map((s, i) => (
          <li key={i} className="flex gap-2 text-sm animate-in fade-in slide-in-from-top-1">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">{i + 1}</span>
            <Md text={s} className="min-w-0 flex-1 [&>p]:my-0" />
          </li>
        ))}
      </ol>
      {done ? (
        <div className="rounded-md bg-ok/10 p-2 text-sm">
          <Md text={ex.answer} />
        </div>
      ) : (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => setShown(shown + 1)}>
            Próximo passo ({shown + 1}/{ex.steps.length})
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setShown(ex.steps.length)}>
            Mostrar tudo
          </Button>
        </div>
      )}
    </div>
  );
}
