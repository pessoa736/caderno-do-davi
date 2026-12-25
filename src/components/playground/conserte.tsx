"use client";
import { useState } from "react";
import type { Defeito } from "@/lib/lua-pecas";
import { Codigo } from "@/components/playground/codigo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RefreshCw, Undo2 } from "lucide-react";

export type Trocas = Record<number, string>; // bloco → o que a pessoa escreveu no lugar

/**
 * Modo Conserte: o programa pronto com um bloco errado. Quem estuda testa, acha o bloco e o reescreve.
 * Ler código com erro treina outra coisa que montar: seguir o que o programa faz, e não o que devia fazer.
 */
export function Conserte({
  assinatura,
  defeito,
  trocas,
  onTroca,
  marcados,
  qual,
  total,
  onOutro,
}: {
  assinatura: string;
  defeito: Defeito;
  trocas: Trocas;
  onTroca: (t: Trocas) => void;
  marcados: number[]; // blocos que a dica aponta
  qual: number;
  total: number;
  onOutro: () => void;
}) {
  const [aberto, setAberto] = useState<number | null>(null);
  const troca = (i: number, texto: string) => {
    const n = { ...trocas };
    if (texto === defeito.blocos[i]) delete n[i];
    else n[i] = texto;
    onTroca(n);
  };
  return (
    <div className="space-y-3" data-conserte>
      <p className="text-sm">
        O programa está quase certo: <strong>um bloco tem um erro</strong>. Teste, compare o esperado com o obtido, toque no bloco errado e corrija o texto dele.
      </p>
      <div className="space-y-1.5 rounded-xl border bg-muted/30 p-2 font-mono text-[12.5px]">
        <div className="px-2 py-1 text-stat">{assinatura}</div>
        {defeito.blocos.map((b, i) => {
          const texto = trocas[i] ?? b;
          const marcado = marcados.includes(i);
          const borda = cn("rounded-lg border bg-background", marcado ? "border-2 border-dashed border-hl" : i in trocas ? "border-stat" : "border-border");
          if (aberto === i)
            return (
              <div key={i} className={cn(borda, "space-y-2 p-2")}>
                <textarea
                  autoFocus
                  value={texto}
                  onChange={(e) => troca(i, e.target.value)}
                  aria-label={`Bloco ${i + 1}`}
                  rows={texto.split("\n").length + 1}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                  autoComplete="off"
                  className="block w-full rounded border bg-background p-2 [overflow-wrap:anywhere]"
                />
                <div className="flex gap-2 font-sans">
                  <Button size="sm" onClick={() => setAberto(null)}>
                    Pronto
                  </Button>
                  {i in trocas && (
                    <Button size="sm" variant="ghost" onClick={() => troca(i, b)}>
                      <Undo2 /> Voltar ao original
                    </Button>
                  )}
                </div>
              </div>
            );
          return (
            <button key={i} data-bloco={i} onClick={() => setAberto(i)} className={cn(borda, "block min-h-11 w-full px-2 py-2 text-left active:scale-[0.98]")}>
              {(marcado || i in trocas) && (
                <span className="mb-1 block font-sans text-xs text-muted-foreground">
                  {[marcado && (marcados.length > 1 ? "suspeito" : "o erro está aqui"), i in trocas && "você mudou"].filter(Boolean).join(", ")}
                </span>
              )}
              <Codigo texto={texto} />
            </button>
          );
        })}
        <div className="px-2 py-1 text-stat">end</div>
      </div>
      {total > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            Erro {qual + 1} de {total}
          </span>
          <Button size="sm" variant="ghost" onClick={onOutro}>
            <RefreshCw /> Outro erro
          </Button>
        </div>
      )}
    </div>
  );
}
