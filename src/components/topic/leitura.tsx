"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { BookOpen, Lock, LockOpen, MonitorSmartphone, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { relogio } from "@/lib/leitura";

/**
 * Leitura antes da prática: Simular, Quiz e Exercícios abrem depois do tempo médio de leitura do tópico.
 * O tempo só conta com a aba Ler aberta, a página visível e em foco, e o texto ocupando a tela.
 * Nada fica salvo (regra da Etapa F): o tempo vive na memória desta aba do navegador e zera ao recarregar.
 */

export const TRAVADAS = ["simular", "quiz", "exercicios"];

// tempo já lido por tópico enquanto a página não recarrega: sair e voltar ao tópico pela navegação do site não zera
const lidos = new Map<string, number>();

type Trava = "sem suporte" | "ativa" | "recusada" | "solta";
interface Estado {
  meta: number;
  segundos: number;
  liberado: boolean;
  motivo: string | null; // null = contando
  tela: Trava;
  setAba: (a: string) => void;
}
const Ctx = createContext<Estado | null>(null);
export const useLeitura = () => useContext(Ctx);

declare global {
  interface Window {
    __E2E_LEITURA_LIVRE?: boolean; // só o E2E define (antes de a página carregar), para testar as outras abas sem esperar
    __E2E_LEITURA_ESCALA?: number; // só o E2E define: acelera o relógio para testar a liberação sem esperar os minutos
  }
}

/** Por que o tempo não está contando agora, ou null se está. */
function motivoPausa(aba: string): string | null {
  if (aba !== "ler") return "o tempo só conta na aba Ler";
  if (document.visibilityState !== "visible") return "a página saiu da tela (outra aba, app ou tela apagada)";
  if (!document.hasFocus()) return "a janela do site não está em foco";
  const r = document.querySelector<HTMLElement>("[data-rascunho]");
  if (r && getComputedStyle(r).display !== "none" && r.getBoundingClientRect().width >= window.innerWidth * 0.9) return "o Rascunho em tela cheia cobre o texto";
  const ler = document.querySelector<HTMLElement>("[data-leitura-texto]");
  if (!ler) return "o texto não está na tela";
  // o texto tem que ocupar pelo menos 40 % da área útil, abaixo do cabeçalho e das abas
  const topo = 110;
  const b = ler.getBoundingClientRect();
  const util = window.innerHeight - topo;
  const visivel = Math.min(b.bottom, window.innerHeight) - Math.max(b.top, topo);
  if (visivel < Math.min(0.4 * util, b.height * 0.9)) return "role até o texto: ele precisa estar na tela";
  return null;
}

export function LeituraProvider({ chave, meta, children }: { chave: string; meta: number; children: React.ReactNode }) {
  const [segundos, setSegundos] = useState(() => lidos.get(chave) ?? 0);
  const [livre, setLivre] = useState(false);
  const [aba, setAba] = useState("ler");
  const [motivo, setMotivo] = useState<string | null>("carregando");
  const [tela, setTela] = useState<Trava>("solta");
  const liberado = livre || segundos >= meta;
  const abaR = useRef(aba);
  abaR.current = aba;

  useEffect(() => {
    if (window.__E2E_LEITURA_LIVRE) setLivre(true);
  }, []);

  // relógio: soma o tempo real entre as batidas, mas nunca mais que 2 s de uma vez (aparelho dormindo não conta)
  useEffect(() => {
    if (liberado) return;
    let antes = Date.now();
    const id = setInterval(() => {
      const agora = Date.now();
      const dt = Math.min(2, (agora - antes) / 1000) * (window.__E2E_LEITURA_ESCALA ?? 1);
      antes = agora;
      const m = motivoPausa(abaR.current);
      setMotivo(m);
      if (m === null)
        setSegundos((s) => {
          const n = Math.min(meta, s + dt);
          lidos.set(chave, n);
          return n;
        });
    }, 1000);
    return () => clearInterval(id);
  }, [liberado, meta, chave]);

  // tela ligada: pede ao aparelho para não apagar enquanto o tempo pode contar; o pedido cai quando a página some e é refeito na volta
  useEffect(() => {
    if (liberado || aba !== "ler") return;
    if (!("wakeLock" in navigator)) {
      setTela("sem suporte");
      return;
    }
    let lock: WakeLockSentinel | null = null;
    let vivo = true;
    const pede = async () => {
      if (document.visibilityState !== "visible" || lock) return;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (!vivo) {
          lock.release();
          return;
        }
        setTela("ativa");
        lock.addEventListener("release", () => {
          lock = null;
          if (vivo) setTela("solta");
        });
      } catch {
        if (vivo) setTela("recusada");
      }
    };
    pede();
    const vis = () => void pede();
    document.addEventListener("visibilitychange", vis);
    return () => {
      vivo = false;
      document.removeEventListener("visibilitychange", vis);
      lock?.release();
      lock = null;
      setTela("solta");
    };
  }, [liberado, aba]);

  return <Ctx.Provider value={{ meta, segundos, liberado, motivo: liberado ? null : motivo, tela, setAba }}>{children}</Ctx.Provider>;
}

const TEXTO_TELA: Record<Trava, string> = {
  ativa: "tela mantida ligada",
  solta: "pedindo para a tela não apagar…",
  recusada: "o navegador não deixou manter a tela ligada: mexa na página de vez em quando ou aumente o tempo de tela do aparelho",
  "sem suporte": "este navegador não consegue manter a tela ligada: aumente o tempo de tela do aparelho",
};

/** Aviso e cronômetro no topo da aba Ler. */
export function LeituraAviso() {
  const l = useLeitura();
  if (!l) return null;
  const { meta, segundos, liberado, motivo, tela } = l;
  if (liberado)
    return (
      <p data-leitura data-liberado="true" className="flex items-center gap-2 rounded-lg border border-ok/40 bg-ok/10 px-3 py-2 text-sm">
        <LockOpen className="size-4 shrink-0 text-ok" aria-hidden />
        Leitura cumprida: Simular, Quiz e Exercícios estão liberados.
      </p>
    );
  const contando = motivo === null;
  return (
    <>
      <div className="space-y-1 rounded-lg border border-hl/50 bg-hl/10 px-3 py-2 text-sm">
        <p className="flex items-center gap-2 font-semibold">
          <Lock className="size-4 shrink-0" aria-hidden /> Leia antes de praticar
        </p>
        <p className="text-[13px]">
          Simular, Quiz e Exercícios abrem depois de <strong>{relogio(meta)}</strong> de leitura, o tempo médio para ler este tópico. O cronômetro só conta com a{" "}
          <strong>aba Ler aberta</strong> e o <strong>texto na tela</strong>, e a <strong>tela não pode apagar</strong>: se apagar, ou se você trocar de aba ou de
          app, ele pausa. Nada fica salvo: recarregar a página zera o tempo.
        </p>
      </div>
      <div
        data-leitura
        data-liberado="false"
        data-segundos={Math.floor(segundos)}
        data-contando={contando}
        role="timer"
        aria-label={`Leitura: ${relogio(segundos)} de ${relogio(meta)}`}
        className="sticky top-[7.1rem] z-20 space-y-1 rounded-lg border bg-background/95 px-3 py-1.5 shadow-sm backdrop-blur"
      >
        <div className="flex items-center gap-2 text-sm">
          {contando ? <Play className="size-3.5 shrink-0 text-ok" aria-hidden /> : <Pause className="size-3.5 shrink-0 text-bad" aria-hidden />}
          <span className="font-mono font-semibold tabular-nums">
            {relogio(segundos)} / {relogio(meta)}
          </span>
          <span className={cn("min-w-0 truncate text-xs", contando ? "text-ok" : "text-bad")}>{contando ? "contando" : motivo === "carregando" ? "começando…" : `pausado: ${motivo}`}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div className="h-full bg-ok transition-[width] duration-1000 ease-linear" style={{ width: `${(100 * segundos) / meta}%` }} />
        </div>
        <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <MonitorSmartphone className="size-3 shrink-0" aria-hidden /> {TEXTO_TELA[tela]}
        </p>
      </div>
    </>
  );
}

/** Conteúdo de uma aba de prática: só monta depois da leitura. */
export function Trava({ children }: { children: React.ReactNode }) {
  const l = useLeitura();
  if (!l || l.liberado) return <>{children}</>;
  return (
    <div data-trava className="space-y-3 rounded-xl border border-dashed p-6 text-center">
      <Lock className="mx-auto size-8 text-muted-foreground" aria-hidden />
      <p className="font-semibold">Esta aba abre depois da leitura</p>
      <p className="text-sm text-muted-foreground">
        Faltam <strong className="font-mono text-foreground">{relogio(l.meta - l.segundos)}</strong> de leitura de {relogio(l.meta)}. O tempo só conta na aba Ler, com o
        texto na tela.
      </p>
      <button type="button" onClick={() => (location.hash = "ler")} className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90">
        <BookOpen className="size-4" aria-hidden /> Ir para a leitura
      </button>
    </div>
  );
}
