"use client";
import { useEffect, useState } from "react";

export interface TocItem {
  id: string;
  label: string;
}

/**
 * Índice da aba Ler, só em tela muito larga (2xl, 1536 px), na coluna da direita.
 * Clicar leva à seção; se outra aba estiver aberta, volta antes para Ler. A troca de aba usa o
 * mesmo #hash que o TopicTabs já escuta, então não há estado novo nem nada salvo.
 */
export function TopicToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  // marca a seção que está no topo da área de leitura
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-128px 0px -55% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  const go = (id: string) => {
    const h = location.hash.slice(1);
    if (h && h !== "ler") {
      history.replaceState(null, "", "#ler");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    // espera a aba Ler aparecer antes de rolar
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" }), 60);
    setActive(id);
  };

  if (!items.length) return null;
  return (
    <aside aria-label="Nesta leitura" className="hidden 2xl:block">
      <nav className="sticky top-16 max-h-[calc(100dvh-5rem)] space-y-2 overflow-y-auto text-sm">
        <p className="text-xs font-medium text-muted-foreground">Nesta leitura</p>
        <ul className="space-y-0.5 border-l">
          {items.map((i) => (
            <li key={i.id}>
              <button
                type="button"
                onClick={() => go(i.id)}
                aria-current={active === i.id ? "location" : undefined}
                className={`-ml-px block w-full border-l-2 py-1 pl-3 text-left leading-snug transition-colors hover:text-foreground ${active === i.id ? "border-foreground font-medium text-foreground" : "border-transparent text-muted-foreground"}`}
              >
                {i.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
