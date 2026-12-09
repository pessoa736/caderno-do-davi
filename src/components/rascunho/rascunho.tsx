"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Maximize2, Minimize2, NotebookPen, X } from "lucide-react";
import { cn } from "@/lib/utils";

// O quadro só baixa quando é aberto pela primeira vez; depois fica montado, então fechar e abrir não apaga.
const Quadro = dynamic(() => import("./quadro"), { ssr: false, loading: () => <div className="flex-1 animate-pulse bg-muted/40" /> });

/**
 * Rascunho para fazer contas: botão flutuante em todas as páginas. No celular abre em tela cheia; do tablet para cima
 * fica encaixado à direita e a página anda para a esquerda, para ler o enunciado e escrever ao lado.
 * Nada fica salvo (regra da Etapa F): o desenho vive na memória e some ao recarregar.
 */
export function Rascunho() {
  const [aberto, setAberto] = useState(false);
  const [montado, setMontado] = useState(false);
  const [cheio, setCheio] = useState(false);

  // marca o <html> para o CSS abrir espaço à direita quando o quadro está encaixado
  useEffect(() => {
    const h = document.documentElement;
    if (aberto && !cheio) h.dataset.rascunho = "doca";
    else delete h.dataset.rascunho;
    return () => {
      delete h.dataset.rascunho;
    };
  }, [aberto, cheio]);

  // quem não tem o botão flutuante, como o modo livro, que põe o Rascunho na própria barra, abre por este evento
  useEffect(() => {
    const abrir = () => {
      setMontado(true);
      setAberto(true);
    };
    window.addEventListener("rascunho:abrir", abrir);
    return () => window.removeEventListener("rascunho:abrir", abrir);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) setAberto(false);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aberto]);

  return (
    <>
      {!aberto && (
        <button
          type="button"
          data-rascunho-abrir
          onClick={() => {
            setMontado(true);
            setAberto(true);
          }}
          data-rascunho-botao
          className="fixed bottom-4 right-4 z-30 inline-flex min-h-11 items-center gap-1.5 rounded-full border bg-card px-3.5 text-sm font-medium shadow-md hover:bg-accent print:hidden"
        >
          <NotebookPen className="size-4" aria-hidden />
          Rascunho
        </button>
      )}
      {montado && (
        <section
          data-rascunho
          aria-label="Rascunho"
          className={cn(
            "fixed z-50 flex-col bg-background shadow-xl print:hidden",
            aberto ? "flex" : "hidden",
            cheio ? "inset-0" : "inset-0 md:left-auto md:w-[var(--rascunho-largura)] md:border-l",
          )}
        >
          <header className="flex items-center gap-2 border-b px-3 py-1">
            <NotebookPen className="size-4 shrink-0" aria-hidden />
            <h2 className="text-sm font-semibold">Rascunho</h2>
            <span className="truncate text-xs text-muted-foreground">não fica salvo: some ao recarregar a página</span>
            <div className="ml-auto flex shrink-0">
              <button
                type="button"
                onClick={() => setCheio((c) => !c)}
                aria-label={cheio ? "Encaixar ao lado da página" : "Tela cheia"}
                title={cheio ? "Encaixar ao lado da página" : "Tela cheia"}
                className="hidden size-9 items-center justify-center rounded-md hover:bg-accent md:inline-flex"
              >
                {cheio ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
              </button>
              <button type="button" onClick={() => setAberto(false)} aria-label="Fechar rascunho" title="Fechar (Esc); o desenho continua aqui" className="inline-flex size-9 items-center justify-center rounded-md hover:bg-accent">
                <X className="size-4" />
              </button>
            </div>
          </header>
          <Quadro ativo={aberto} />
        </section>
      )}
    </>
  );
}
