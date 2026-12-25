"use client";
import { useState } from "react";
import { NOME_NIVEL, type Question } from "@/content/types";
import { Md } from "@/lib/md";
import { close, parseNum } from "@/lib/compare";
import { opcoesExatas } from "@/lib/exato";
import { Button } from "@/components/ui/button";
import { Alternativas, cabemEmPar } from "./alternativas";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle } from "lucide-react";

/** Uma questão com feedback imediato e explicativo. `onAnswer` dispara uma vez. */
export function QuestionCard({ q, onAnswer, onNext, nextLabel = "Próxima" }: { q: Question; onAnswer: (ok: boolean) => void; onNext: () => void; nextLabel?: string }) {
  const [pick, setPick] = useState<number | null>(null);
  const [val, setVal] = useState("");
  const [result, setResult] = useState<boolean | null>(null);

  // múltipla escolha na ordem do conteúdo; valor exato (π, e, √, ln) embaralhado, sempre igual para a mesma questão
  const opcoes = q.kind === "mcq" ? q.options.map((texto, i) => ({ texto, certa: i === q.correct })) : q.alternativas ? opcoesExatas(q.id, q.alternativas, q.unit) : null;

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
      {opcoes ? (
        <Alternativas
          opcoes={opcoes}
          emPar={q.kind === "num" && cabemEmPar(q.alternativas!, q.unit)}
          marca={(i) => (result === null ? undefined : opcoes[i].certa ? "certa" : pick === i ? "errada" : undefined)}
          travada={() => result !== null}
          onMarcar={(i) => {
            setPick(i);
            submit(opcoes[i].certa);
          }}
        />
      ) : (
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const x = parseNum(val);
            if (Number.isNaN(x) || result !== null) return;
            if (q.kind === "num") submit(close(x, q.answer, q.tolerance));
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
          {q.kind === "num" && q.unit && <span className="text-sm text-muted-foreground">{q.unit}</span>}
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
            {q.kind === "num" && !opcoes && !result && (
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
