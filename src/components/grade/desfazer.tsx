"use client";
import { useEffect } from "react";
import { Undo2 } from "lucide-react";
import { desfazer, esquecerFeito, useFeito } from "@/lib/grade-store";

const SEGUNDOS = 8;

/**
 * Aviso no pé da página depois de cada mudança na grade: o que mudou e o botão de voltar atrás. Fica em pé acima do
 * botão Rascunho no celular, e some sozinho.
 */
export function Desfazer() {
  const f = useFeito();
  useEffect(() => {
    if (!f) return;
    const t = setTimeout(esquecerFeito, SEGUNDOS * 1000);
    return () => clearTimeout(t);
  }, [f]);
  // sair da página encerra a chance de desfazer: em outra tela o aviso não diria nada
  useEffect(() => esquecerFeito, []);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-3 bottom-20 z-40 flex justify-center sm:bottom-4">
      {f && (
        <div key={f.n} className="pointer-events-auto flex max-w-md items-center gap-2 rounded-lg border bg-foreground py-1 pl-3 pr-1 text-sm text-background shadow-lg animate-in fade-in" data-feito>
          <span className="min-w-0 flex-1 leading-snug">{f.texto}</span>
          <button type="button" onClick={desfazer} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-3 font-semibold underline-offset-2 hover:underline" data-acao="desfazer">
            <Undo2 className="size-4" aria-hidden />
            Desfazer
          </button>
        </div>
      )}
    </div>
  );
}
