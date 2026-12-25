import { larguraExata } from "@/lib/exato";
import { Linha } from "@/lib/md";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle } from "lucide-react";

export type Opcao = { texto: string; certa: boolean };
/** O que a alternativa mostra: nada, acerto ou erro. O ícone repete a cor, para quem não distingue verde de vermelho. */
export type Marca = "certa" | "errada" | undefined;

/**
 * Lista de alternativas do quiz e dos exercícios. `emPar` põe duas por linha: serve para valor exato curto, como 15π/2.
 * Quem usa decide o que acontece ao marcar e o que cada alternativa mostra.
 */
export function Alternativas({ opcoes, marca, travada, onMarcar, emPar = false }: { opcoes: Opcao[]; marca: (i: number) => Marca; travada: (i: number) => boolean; onMarcar: (i: number) => void; emPar?: boolean }) {
  return (
    <div role="group" aria-label="Alternativas" className={cn("grid gap-2", emPar && "grid-cols-2")}>
      {opcoes.map((o, i) => {
        const m = marca(i);
        return (
          <button
            key={i}
            type="button"
            disabled={travada(i)}
            onClick={() => onMarcar(i)}
            className={cn(
              "flex min-w-0 gap-2 rounded-lg border p-3 text-left text-sm transition-colors",
              emPar ? "items-center" : "items-baseline",
              "enabled:hover:bg-accent enabled:active:bg-accent",
              m === "certa" && "border-ok bg-ok/10",
              m === "errada" && "border-bad bg-bad/10",
            )}
          >
            <span className="font-mono text-muted-foreground">{String.fromCharCode(97 + i)})</span>
            <span className="min-w-0 flex-1">
              <Linha text={o.texto} />
            </span>
            {m === "certa" && <CheckCircle2 role="img" aria-label="certa" className="size-4 shrink-0 self-center text-ok" />}
            {m === "errada" && <XCircle role="img" aria-label="errada" className="size-4 shrink-0 self-center text-bad" />}
          </button>
        );
      })}
    </div>
  );
}

/** Cabem duas por linha no celular? Só quando todas são curtas, já contando a unidade e o ícone de certo ou errado. */
export const cabemEmPar = (alternativas: string[], unidade = "") => alternativas.every((a) => larguraExata(a) + 0.85 * unidade.length <= 9);
