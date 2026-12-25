"use client";
import { useState } from "react";
import { parseNum } from "@/lib/compare";
import { Linha } from "@/lib/md";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Resposta em número, digitada. O botão ± existe porque o teclado de números do iPhone não tem o sinal de menos. */
export function RespostaDigitada({
  unidade,
  botao,
  exemplo = "resultado",
  travada,
  aoMudar,
  aoResponder,
  children,
}: {
  unidade?: string;
  botao: string;
  /** O que o campo vazio diz. */
  exemplo?: string;
  travada?: boolean;
  aoMudar?: () => void;
  aoResponder: (x: number) => void;
  children?: React.ReactNode;
}) {
  const [val, setVal] = useState("");
  const [naoLeu, setNaoLeu] = useState(false);
  const negativo = /^\s*[-−–]/.test(val);
  const mudar = (v: string) => {
    setVal(v);
    setNaoLeu(false);
    aoMudar?.();
  };
  return (
    <form
      className="space-y-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        const x = parseNum(val);
        setNaoLeu(Number.isNaN(x));
        if (!Number.isNaN(x)) aoResponder(x);
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex">
          <button
            type="button"
            disabled={travada}
            aria-label="Trocar o sinal"
            aria-pressed={negativo}
            onClick={() => mudar(negativo ? val.replace(/^\s*[-−–]\s*/, "") : `-${val.trim()}`)}
            className={cn("size-10 shrink-0 rounded-l-md border border-r-0 font-mono hover:bg-accent disabled:pointer-events-none disabled:opacity-50", negativo && "bg-accent")}
          >
            ±
          </button>
          <input
            inputMode="decimal"
            value={val}
            disabled={travada}
            onChange={(e) => mudar(e.target.value)}
            placeholder={exemplo}
            aria-label="Sua resposta"
            aria-invalid={naoLeu || undefined}
            className="h-10 w-28 rounded-r-md border bg-background px-2 font-mono"
          />
        </span>
        {unidade && (
          <span className="text-sm text-muted-foreground">
            <Linha text={unidade} />
          </span>
        )}
        <Button type="submit" size="sm" disabled={travada || !val.trim()}>
          {botao}
        </Button>
        {children}
      </div>
      {naoLeu && (
        <p role="alert" className="text-xs text-bad">
          Não li um número aí. Escreva como 1,5 ou 4/3.
        </p>
      )}
    </form>
  );
}
