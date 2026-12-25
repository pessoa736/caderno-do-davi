import type { Pergunta } from "@/content/types";
import { Linha } from "@/lib/md";

/**
 * Pergunta no meio da leitura. A resposta fica fechada até a pessoa pensar; com `details`, abre sem JavaScript.
 * Fica fora do "Ouvir" (que lê só parágrafos), porque a voz contaria a resposta antes da hora.
 */
export function Pausa({ p }: { p: Pergunta }) {
  return (
    <details data-pausa className="group my-3 rounded-md border-l-4 border-hl bg-hl/10 px-3 py-2 text-sm">
      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span className="block text-xs font-semibold uppercase text-muted-foreground">Pare e responda</span>
        <span className="block font-medium"><Linha text={p.pergunta} /></span>
        <span className="mt-1 block text-xs underline underline-offset-2 group-open:hidden">Ver a resposta</span>
      </summary>
      <div className="mt-2 border-t pt-2"><Linha text={p.resposta} /></div>
    </details>
  );
}
