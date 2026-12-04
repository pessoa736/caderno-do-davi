"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Md } from "@/lib/md";
import type { Historia } from "@/content/types";

/**
 * "Como isso surgiu" em slides: primeiro a linha do tempo, um marco por slide, depois as alegorias.
 * Todos os slides vão no HTML e só o atual fica visível: sem JS, ou na busca do navegador, o texto
 * continua lá. As setas do teclado não são usadas aqui porque o modo livro já as usa para virar página.
 */
export function HistoriaSlides({ h }: { h: Historia }) {
  const slides = [
    ...h.marcos.map((m) => ({ rotulo: m.quando, titulo: m.titulo, texto: m.texto, ondeFalha: undefined as string | undefined })),
    ...h.alegorias.map((a) => ({ rotulo: "Pense assim", titulo: a.titulo, texto: a.texto, ondeFalha: a.ondeFalha })),
  ];
  const [i, setI] = useState(0);
  return (
    <div data-historia className="rounded-xl border bg-card p-4">
      {slides.map((s, k) => (
        <article key={k} hidden={k !== i} aria-roledescription="slide" aria-label={`${k + 1} de ${slides.length}`} className="min-h-48 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{s.rotulo}</p>
          <h3 className="font-serif text-lg font-semibold leading-snug">{s.titulo}</h3>
          <Md text={s.texto} className="text-[15px]" />
          {s.ondeFalha && (
            <div className="rounded-lg border-l-4 border-bad/60 bg-bad/5 px-3 py-2 text-sm">
              <span className="font-semibold">Onde a comparação falha: </span>
              <Md text={s.ondeFalha} className="inline [&>p]:inline" />
            </div>
          )}
        </article>
      ))}
      <div className="mt-3 flex items-center justify-between gap-2 border-t pt-3">
        <Button variant="outline" size="sm" onClick={() => setI((k) => Math.max(k - 1, 0))} disabled={i === 0} aria-label="Slide anterior">
          <ChevronLeft className="size-4" /> Anterior
        </Button>
        <span aria-live="polite" className="text-xs tabular-nums text-muted-foreground">
          {i + 1} / {slides.length}
        </span>
        <Button variant="outline" size="sm" onClick={() => setI((k) => Math.min(k + 1, slides.length - 1))} disabled={i === slides.length - 1} aria-label="Próximo slide">
          Próximo <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
