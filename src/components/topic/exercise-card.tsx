"use client";
import { useState } from "react";
import type { Exercise } from "@/content/exercises";
import { NOME_NIVEL } from "@/content/types";
import { Linha, Md } from "@/lib/md";
import { close, parseNum } from "@/lib/compare";
import { opcoesExatas } from "@/lib/exato";
import { recordAnswer } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Alternativas, cabemEmPar } from "./alternativas";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle } from "lucide-react";

/**
 * Um exercício de papel e lápis. Só a primeira resposta conta para a fila da Revisão, e conta como erro se
 * a pessoa abriu a resolução antes de tentar. Na Revisão, `onAnswer` avisa a sessão e `onNext` passa adiante.
 */
export function ExerciseCard({ ex, n, onAnswer, onNext, nextLabel = "Continuar" }: { ex: Exercise; n: number; onAnswer?: (ok: boolean) => void; onNext?: () => void; nextLabel?: string }) {
  const [val, setVal] = useState("");
  const [marcadas, setMarcadas] = useState<number[]>([]);
  const [state, setState] = useState<"idle" | "ok" | "bad">("idle");
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(false);
  const [sol, setSol] = useState(0);
  const [contou, setContou] = useState(false);
  const contar = (ok: boolean) => {
    if (contou) return;
    setContou(true);
    recordAnswer(ex.id, ok);
    onAnswer?.(ok);
  };
  // valor exato (π, e, √, ln): marca em vez de digitar; a errada trava, e dá para tentar outra
  const opcoes = ex.alternativas && opcoesExatas(ex.id, ex.alternativas, ex.unit);
  const responder = (ok: boolean) => {
    contar(ok && sol === 0);
    setState(ok ? "ok" : "bad");
    setTries(tries + 1);
    if (ok) setSol(ex.solution.length);
  };
  return (
    <div className={cn("space-y-3 rounded-xl border p-3", state === "ok" && "border-ok/60")}>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="font-semibold">Exercício {n}</span>
        <span aria-hidden>{"●".repeat(ex.level) + "○".repeat(5 - ex.level)}</span>
        <span>nível {ex.level}, {NOME_NIVEL[ex.level]}</span>
      </div>
      <Md text={ex.statement} className="text-[15px]" />
      {opcoes ? (
        <Alternativas
          opcoes={opcoes}
          emPar={cabemEmPar(ex.alternativas!, ex.unit)}
          marca={(i) => (!marcadas.includes(i) ? undefined : opcoes[i].certa ? "certa" : "errada")}
          travada={(i) => state === "ok" || marcadas.includes(i)}
          onMarcar={(i) => {
            setMarcadas([...marcadas, i]);
            responder(opcoes[i].certa);
          }}
        />
      ) : (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const x = parseNum(val);
            if (!Number.isNaN(x)) responder(close(x, ex.answer, ex.tolerance));
          }}
        >
          <input
            inputMode="decimal"
            value={val}
            onChange={(e) => {
              setVal(e.target.value);
              setState("idle");
            }}
            placeholder="resultado"
            className="h-10 w-32 rounded-md border bg-background px-2 font-mono"
          />
          <span className="text-sm text-muted-foreground">
            <Linha text={ex.unit} />
          </span>
          <Button type="submit" size="sm" disabled={!val.trim()}>
            Conferir
          </Button>
          {state === "ok" && <CheckCircle2 className="size-5 text-ok" />}
          {state === "bad" && <XCircle className="size-5 text-bad" />}
        </form>
      )}
      {state === "bad" && <p className="text-xs text-bad">Ainda não. {opcoes ? "Refaça a conta e marque outra" : "Confira unidades e sinais"}{ex.hint && !hint ? ", ou peça uma dica" : ""}.</p>}
      <div className="flex flex-wrap gap-2">
        {ex.hint && !hint && state !== "ok" && (
          <Button size="sm" variant="ghost" onClick={() => setHint(true)}>
            Dica
          </Button>
        )}
        {sol < ex.solution.length && (tries > 0 || hint || sol > 0) && (
          <Button size="sm" variant="ghost" onClick={() => setSol(sol + 1)}>
            {sol === 0 ? "Ver 1º passo da resolução" : `Próximo passo (${sol + 1}/${ex.solution.length})`}
          </Button>
        )}
        {onNext && !contou && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              contar(false);
              setSol(Math.max(sol, 1));
            }}
          >
            Não sei fazer
          </Button>
        )}
        {onNext && contou && (
          <Button size="sm" className="ml-auto" onClick={onNext}>
            {nextLabel}
          </Button>
        )}
      </div>
      {hint && ex.hint && <Md text={"> " + ex.hint} className="text-sm" />}
      {sol > 0 && (
        <ol className="space-y-1.5 rounded-lg bg-muted/40 p-3 text-sm">
          {ex.solution.slice(0, sol).map((s, i) => (
            <li key={i} className="flex gap-2">
              <span className="font-bold text-muted-foreground">{i + 1}.</span>
              <Md text={s} className="[&>p]:my-0" />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
