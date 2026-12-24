"use client";
import { useState } from "react";
import { NOME_NIVEL, type Question } from "@/content/types";
import { Linha, Md } from "@/lib/md";
import { close, parseNum } from "@/lib/compare";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle } from "lucide-react";

/** Uma questão com feedback imediato e explicativo. `onAnswer` dispara uma vez. */
export function QuestionCard({ q, onAnswer, onNext, nextLabel = "Próxima" }: { q: Question; onAnswer: (ok: boolean) => void; onNext: () => void; nextLabel?: string }) {
  const [pick, setPick] = useState<number | null>(null);
  const [val, setVal] = useState("");
  const [result, setResult] = useState<boolean | null>(null);

  function submit(ok: boolean) {
    setResult(ok);
    onAnswer(ok);
  }

  return (
    <div className="space-y-3">
      {q.nivel && (
        <p className="text-xs text-muted-foreground">
          <span aria-hidden>{"●".repeat(q.nivel) + "○".repeat(5 - q.nivel)}</span> nível {q.nivel}, {NOME_NIVEL[q.nivel]}
        </p>
      )}
      <Md text={q.prompt} className="font-medium" />
      {q.kind === "mcq" ? (
        <div className="grid gap-2">
          {q.options.map((o, i) => {
            const state = result === null ? (pick === i ? "pick" : "") : i === q.correct ? "right" : pick === i ? "wrong" : "";
            return (
              <button
                key={i}
                disabled={result !== null}
                onClick={() => {
                  setPick(i);
                  submit(i === q.correct);
                }}
                className={cn(
                  "rounded-lg border p-3 text-left text-sm transition-colors",
                  result === null && "hover:bg-accent active:bg-accent",
                  state === "right" && "border-ok bg-ok/10",
                  state === "wrong" && "border-bad bg-bad/10",
                )}
              >
                <span className="mr-2 font-mono text-muted-foreground">{String.fromCharCode(97 + i)})</span>
                <Linha text={o} />
              </button>
            );
          })}
        </div>
      ) : (
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const x = parseNum(val);
            if (Number.isNaN(x) || result !== null) return;
            submit(close(x, q.answer, q.tolerance));
          }}
        >
          <input
            inputMode="decimal"
            value={val}
            disabled={result !== null}
            onChange={(e) => setVal(e.target.value)}
            placeholder="valor (com sinal)"
            className="w-44 rounded-md border bg-background px-2 py-1.5 font-mono text-sm"
          />
          {q.unit && <span className="text-sm text-muted-foreground">{q.unit}</span>}
          <Button size="sm" type="submit" disabled={result !== null || !val.trim()}>
            Checar
          </Button>
        </form>
      )}
      {result !== null && (
        <div className={cn("space-y-2 rounded-lg p-3 text-sm animate-in fade-in", result ? "bg-ok/10" : "bg-bad/10")}>
          <div className="flex items-center gap-2 font-semibold">
            {result ? <CheckCircle2 className="size-4 text-ok" /> : <XCircle className="size-4 text-bad" />}
            {result ? "Correto" : "Não foi dessa vez"}
            {q.kind === "num" && !result && (
              <span className="font-normal">
                — esperado ≈ {q.answer.toLocaleString("pt-BR", { maximumSignificantDigits: 4 })} {q.unit}
              </span>
            )}
          </div>
          <Md text={q.explanation} />
          <Button size="sm" onClick={onNext}>
            {nextLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
