"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { TocList, goToSection, useTocActive, type TocItem } from "./topic-toc";
import { cn } from "@/lib/utils";

/**
 * Abaixo das telas em que as colunas laterais aparecem, a lista de tópicos (esquerda, abaixo de xl)
 * e o índice da leitura (direita, abaixo de 2xl) viram gavetas: uma aba fina presa na borda da tela
 * abre um painel que desliza daquele lado. Nada é salvo: fechou, acabou.
 */
type Lado = "esquerda" | "direita";

function Gaveta({ lado, rotulo, aberta, abrir, fechar, className, children }: {
  lado: Lado;
  rotulo: string;
  aberta: boolean;
  abrir: () => void;
  fechar: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const painel = useRef<HTMLDivElement>(null);
  const aba = useRef<HTMLButtonElement>(null);
  const esq = lado === "esquerda";

  // aberta: foco no painel, Esc fecha, a página de trás não rola; fechou: o foco volta para a aba
  useEffect(() => {
    if (!aberta) return;
    const voltar = aba.current;
    painel.current?.querySelector<HTMLElement>("[aria-current], a, button")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    document.addEventListener("keydown", onKey);
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      html.style.overflow = antes;
      voltar?.focus({ preventScroll: true });
    };
  }, [aberta, fechar]);

  return (
    <div className={className}>
      <button
        ref={aba}
        type="button"
        onClick={abrir}
        aria-expanded={aberta}
        aria-label={`Abrir ${rotulo.toLowerCase()}`}
        data-gaveta-aba={lado}
        className={cn(
          "fixed top-[58%] z-30 flex h-28 w-5 -translate-y-1/2 items-center justify-center border bg-card/95 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur hover:text-foreground",
          esq ? "left-0 rounded-r-lg border-l-0" : "right-0 rounded-l-lg border-r-0",
        )}
      >
        {/* texto na vertical: de baixo para cima à esquerda, de cima para baixo à direita */}
        <span className={cn("whitespace-nowrap [writing-mode:vertical-rl]", esq && "rotate-180")}>{rotulo}</span>
      </button>

      <div
        aria-hidden
        onClick={fechar}
        className={cn("fixed inset-0 z-40 bg-black/40 motion-safe:transition-opacity", aberta ? "opacity-100" : "pointer-events-none opacity-0")}
      />
      <div
        ref={painel}
        role="dialog"
        aria-modal="true"
        aria-label={rotulo}
        inert={!aberta}
        data-gaveta={lado}
        data-aberta={aberta}
        className={cn(
          "fixed inset-y-0 z-50 flex w-[85vw] max-w-sm flex-col bg-background shadow-xl motion-safe:transition-transform motion-safe:duration-200",
          esq ? "left-0 border-r" : "right-0 border-l",
          aberta ? "translate-x-0" : esq ? "-translate-x-full" : "translate-x-full",
          !aberta && "invisible motion-safe:[transition:transform_200ms,visibility_0s_200ms]",
        )}
      >
        <div className="flex items-center justify-between border-b px-4 py-2">
          <p className="text-sm font-semibold">{rotulo}</p>
          <button type="button" onClick={fechar} aria-label="Fechar" className="flex size-10 items-center justify-center rounded-md hover:bg-accent">
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-3">{children}</div>
      </div>
    </div>
  );
}

export function TopicDrawers({ topics, toc }: { topics: React.ReactNode; toc: TocItem[] }) {
  const [aberta, setAberta] = useState<Lado | null>(null);
  const [active, setActive] = useTocActive(toc);
  const fechar = () => setAberta(null);

  return (
    <>
      <Gaveta lado="esquerda" rotulo="Tópicos" aberta={aberta === "esquerda"} abrir={() => setAberta("esquerda")} fechar={fechar} className="xl:hidden">
        {/* clicar num tópico navega; a gaveta fecha junto */}
        <div onClick={(e) => (e.target as HTMLElement).closest("a") && fechar()}>{topics}</div>
      </Gaveta>
      {toc.length > 0 && (
        <Gaveta lado="direita" rotulo="Nesta leitura" aberta={aberta === "direita"} abrir={() => setAberta("direita")} fechar={fechar} className="2xl:hidden">
          <TocList
            items={toc}
            active={active}
            onGo={(id) => {
              fechar();
              setActive(id);
              goToSection(id, 220); // depois de a gaveta sair e a rolagem da página voltar
            }}
          />
        </Gaveta>
      )}
    </>
  );
}
