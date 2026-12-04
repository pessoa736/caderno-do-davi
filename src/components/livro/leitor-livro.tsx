"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, List } from "lucide-react";

export interface PaginaLivro {
  id: string;
  /** Cabeçalho corrido, no alto da página: parte e tópico. */
  corrido: string;
  conteudo: React.ReactNode;
}

/** Acha a página pelo id do #hash; um id incompleto, como "quimica", cai na primeira página dele. */
function indiceDo(paginas: PaginaLivro[], hash: string): number {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  if (!id) return 0;
  const exato = paginas.findIndex((p) => p.id === id);
  if (exato >= 0) return exato;
  const dentro = paginas.findIndex((p) => p.id.startsWith(id + "/"));
  return dentro >= 0 ? dentro : 0;
}

// O que recebe a seta do teclado ou o arrasto por conta própria: não vira troca de página.
const INTERATIVO = "input, textarea, select, button, a, svg, canvas, [role=slider], [contenteditable=true]";

/**
 * Leitor do modo livro: mostra uma página por vez. Só a página aberta fica montada, então as
 * simulações das outras páginas não rodam. A página atual vive no #hash e em nada mais.
 */
export function LeitorLivro({ paginas }: { paginas: PaginaLivro[] }) {
  const [i, setI] = useState(0);
  const topo = useRef<HTMLDivElement>(null);
  const total = paginas.length;

  // abre na página do link e acompanha os links do sumário, que só trocam o #hash
  useEffect(() => {
    const ler = () => setI(indiceDo(paginas, location.hash));
    ler();
    window.addEventListener("hashchange", ler);
    return () => window.removeEventListener("hashchange", ler);
  }, [paginas]);

  // a URL sempre aponta para a página aberta; trocar de página volta ao topo dela
  const primeira = useRef(true);
  useEffect(() => {
    const id = paginas[i]?.id;
    if (id && decodeURIComponent(location.hash.slice(1)) !== id) history.replaceState(null, "", `#${id}`);
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    topo.current?.scrollIntoView({ block: "start" });
  }, [i, paginas]);

  const ir = useCallback((n: number) => setI(Math.max(0, Math.min(total - 1, n))), [total]);

  // setas do teclado, fora de campos e controles
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest?.(INTERATIVO)) return;
      if (e.key === "ArrowRight") ir(i + 1);
      else if (e.key === "ArrowLeft") ir(i - 1);
      else return;
      e.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [i, ir]);

  // arrastar para o lado no celular vira a página, se o toque não começou numa simulação ou controle
  const toque = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    toque.current = (e.target as HTMLElement).closest(INTERATIVO) ? null : { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const ini = toque.current;
    toque.current = null;
    if (!ini) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - ini.x;
    if (Math.abs(dx) > 70 && Math.abs(t.clientY - ini.y) < 50) ir(dx < 0 ? i + 1 : i - 1);
  };

  const p = paginas[i];
  return (
    <div ref={topo} className="mx-auto max-w-3xl scroll-mt-16">
      <p className="mb-2 min-h-4 truncate text-xs text-muted-foreground" aria-hidden>
        {p.corrido}
      </p>
      <article
        key={p.id}
        data-pagina={p.id}
        aria-label={`Página ${i + 1} de ${total}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="min-h-[70dvh] space-y-4 rounded-md border bg-card px-4 py-6 shadow-sm sm:px-10 sm:py-10"
      >
        {p.conteudo}
      </article>

      <nav
        aria-label="Páginas do livro"
        className="sticky bottom-0 z-30 -mx-3 mt-3 flex items-center gap-1 border-t bg-background/95 px-3 py-2 backdrop-blur sm:mx-0 sm:rounded-md sm:border"
      >
        <button
          type="button"
          onClick={() => ir(i - 1)}
          disabled={i === 0}
          className="flex min-h-11 items-center gap-1 rounded-md px-2 text-sm hover:bg-accent disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">Anterior</span>
        </button>
        <a href="#sumario" className="flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm hover:bg-accent">
          <List className="size-4" />
          Sumário
        </a>
        <span className="mx-auto text-sm tabular-nums text-muted-foreground" data-numero-pagina>
          {i === 0 ? "capa" : `p. ${i + 1} de ${total}`}
        </span>
        <button
          type="button"
          onClick={() => ir(i + 1)}
          disabled={i === total - 1}
          className="flex min-h-11 items-center gap-1 rounded-md px-2 text-sm hover:bg-accent disabled:opacity-40"
        >
          <span className="hidden sm:inline">Próxima</span>
          <ChevronRight className="size-4" />
        </button>
      </nav>
    </div>
  );
}
