"use client";
import { useEffect, useState } from "react";

export interface TocItem {
  id: string;
  label: string;
}

/** Seção da aba Ler que está no topo da área de leitura. */
export function useTocActive(items: TocItem[]) {
  const [active, setActive] = useState(items[0]?.id);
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
  return [active, setActive] as const;
}

/**
 * Leva à seção; se outra aba estiver aberta, volta antes para Ler. A troca de aba usa o mesmo
 * #hash que o TopicTabs já escuta, então não há estado novo nem nada salvo.
 */
export function goToSection(id: string, delay = 60) {
  const h = location.hash.slice(1);
  if (h && h !== "ler") {
    history.replaceState(null, "", "#ler");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
  const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  // espera a aba Ler aparecer (e a gaveta fechar) antes de rolar
  setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" }), delay);
}

export function TocList({ items, active, onGo }: { items: TocItem[]; active?: string; onGo: (id: string) => void }) {
  return (
    <ul className="space-y-0.5 border-l text-sm">
      {items.map((i) => (
        <li key={i.id}>
          <button
            type="button"
            onClick={() => onGo(i.id)}
            aria-current={active === i.id ? "location" : undefined}
            className={`-ml-px block w-full border-l-2 py-1.5 pl-3 text-left leading-snug transition-colors hover:text-foreground ${active === i.id ? "border-foreground font-medium text-foreground" : "border-transparent text-muted-foreground"}`}
          >
            {i.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Índice da aba Ler na coluna da direita, só em tela muito larga (2xl, 1536 px). */
export function TopicToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useTocActive(items);
  if (!items.length) return null;
  return (
    <aside aria-label="Nesta leitura" className="hidden 2xl:block">
      <nav className="sticky top-16 max-h-[calc(100dvh-5rem)] space-y-2 overflow-y-auto">
        <p className="text-xs font-medium text-muted-foreground">Nesta leitura</p>
        <TocList
          items={items}
          active={active}
          onGo={(id) => {
            goToSection(id);
            setActive(id);
          }}
        />
      </nav>
    </aside>
  );
}
