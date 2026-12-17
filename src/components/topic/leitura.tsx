"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { BookOpen, Lock, LockOpen, MonitorSmartphone, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { relogio } from "@/lib/leitura";
import { leituraSalva, salvarLeitura, zerarLeitura } from "@/lib/progress";
import { setTravaLeitura, useTravaLeitura } from "@/lib/trava-leitura";

/**
 * Leitura antes da prática, se a pessoa quiser: com a trava ligada (opção dela, desligada por padrão e confirmada antes),
 * Simular, Quiz e Exercícios abrem depois do tempo médio de leitura do tópico. Desligada, tudo abre direto e não há cronômetro.
 * O tempo só conta com a aba Ler aberta, a página visível e em foco, e o texto ocupando a tela.
 * O tempo fica salvo no localStorage, junto do progresso (`leitura` em estudos-ect:v1), e viaja no arquivo de /progresso.
 * Um botão Zerar recomeça a contagem do tópico e volta a travar as abas de prática.
 */

export const TRAVADAS = ["simular", "quiz", "exercicios"];

// tempo já lido por tópico nesta aba: o valor vivo, que anda a cada batida; o salvo no navegador anda a cada SALVA_A_CADA
const lidos = new Map<string, number>();
const SALVA_A_CADA = 5000; // ms: gravar a cada batida faria todo componente que lê o progresso renderizar de novo por segundo

type Trava = "sem suporte" | "ativa" | "recusada" | "solta";
interface Estado {
  meta: number;
  segundos: number;
  trava: boolean; // a pessoa escolheu travar a prática até ler
  cumprida: boolean; // o tempo de leitura já foi cumprido
  liberado: boolean; // as abas de prática estão abertas: sem trava, ou com a leitura cumprida
  motivo: string | null; // null = contando
  tela: Trava;
  setAba: (a: string) => void;
  zerar: () => void;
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
  const trava = useTravaLeitura();
  const cumprida = livre || segundos >= meta;
  const liberado = !trava || cumprida;
  const abaR = useRef(aba);
  abaR.current = aba;

  useEffect(() => {
    if (window.__E2E_LEITURA_LIVRE) setLivre(true);
  }, []);

  // o salvo só existe no navegador: lê depois de montar, para o HTML estático e o primeiro render baterem
  useEffect(() => {
    const s = Math.min(meta, Math.max(lidos.get(chave) ?? 0, leituraSalva(chave)));
    lidos.set(chave, s);
    setSegundos(s);
  }, [chave, meta]);

  // grava ao sair: trocar de aba ou de app, fechar a página ou navegar para outro tópico
  useEffect(() => {
    const grava = () => {
      const s = lidos.get(chave);
      if (s !== undefined) salvarLeitura(chave, s);
    };
    const vis = () => document.visibilityState === "hidden" && grava();
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("pagehide", grava);
    return () => {
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("pagehide", grava);
      grava();
    };
  }, [chave]);

  const zerar = () => {
    lidos.set(chave, 0);
    zerarLeitura(chave);
    setSegundos(0);
    setMotivo("carregando");
  };

  // relógio: soma o tempo real entre as batidas, mas nunca mais que 2 s de uma vez (aparelho dormindo não conta)
  useEffect(() => {
    if (liberado) return;
    let antes = Date.now();
    let salvoEm = antes;
    const id = setInterval(() => {
      const agora = Date.now();
      const dt = Math.min(2, (agora - antes) / 1000) * (window.__E2E_LEITURA_ESCALA ?? 1);
      antes = agora;
      const m = motivoPausa(abaR.current);
      setMotivo(m);
      if (m === null) {
        // o valor vivo fica no mapa, fora do updater do React: gravar avisa outros componentes, e isso não pode
        // acontecer no meio de um render
        const n = Math.min(meta, (lidos.get(chave) ?? 0) + dt);
        lidos.set(chave, n);
        setSegundos(n);
        // grava de tempos em tempos, e na hora em que a leitura se cumpre, para recarregar não travar de novo
        if (n >= meta || agora - salvoEm >= SALVA_A_CADA) {
          salvoEm = agora;
          salvarLeitura(chave, n);
        }
      }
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

  return <Ctx.Provider value={{ meta, segundos, trava, cumprida, liberado, motivo: liberado ? null : motivo, tela, setAba, zerar }}>{children}</Ctx.Provider>;
}

const TEXTO_TELA: Record<Trava, string> = {
  ativa: "tela mantida ligada",
  solta: "pedindo para a tela não apagar…",
  recusada: "o navegador não deixou manter a tela ligada: mexa na página de vez em quando ou aumente o tempo de tela do aparelho",
  "sem suporte": "este navegador não consegue manter a tela ligada: aumente o tempo de tela do aparelho",
};

/** Botão discreto que zera o cronômetro do tópico. */
function BotaoZerar({ zerar }: { zerar: () => void }) {
  return (
    <button
      type="button"
      data-acao="zerar-leitura"
      onClick={zerar}
      title="Zerar o tempo de leitura deste tópico"
      className="ml-auto inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md px-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
    >
      <RotateCcw className="size-3.5" aria-hidden /> Zerar
    </button>
  );
}

/** Aviso e cronômetro no topo da aba Ler. */
/** Sem trava: só o tempo médio, discreto, e o convite para travar, que pede confirmação antes de ligar. */
function SemTrava({ meta }: { meta: number }) {
  const [confirmando, setConfirmando] = useState(false);
  return (
    <div data-leitura data-trava-leitura="desligada" data-liberado="true" className="space-y-2 rounded-lg border px-3 py-2 text-sm text-muted-foreground">
      <div className="flex items-start gap-2">
        <Timer className="mt-0.5 size-4 shrink-0" aria-hidden />
        <div className="min-w-0 flex-1">
          <p>
            Leitura de uns <strong className="font-mono text-foreground">{relogio(meta)}</strong>. Simular, Quiz e Exercícios já estão abertos.
          </p>
          {!confirmando && (
            <button
              type="button"
              data-acao="ligar-trava"
              onClick={() => setConfirmando(true)}
              className="-ml-2 mt-1 inline-flex min-h-8 items-center gap-1 rounded-md px-2 text-xs underline-offset-2 hover:bg-accent hover:text-foreground hover:underline"
            >
              <Lock className="size-3.5" aria-hidden /> Quero ler antes de praticar
            </button>
          )}
        </div>
      </div>
      {confirmando && (
        <div className="space-y-2 rounded-md border border-hl/50 bg-hl/10 p-3 text-foreground" role="group" aria-label="Ligar a trava de leitura">
          <p className="text-[13px]">
            Ligar a trava? Em <strong>todos os tópicos</strong>, Simular, Quiz e Exercícios só vão abrir depois do tempo médio de leitura, contado com a aba Ler aberta
            e o texto na tela. A escolha fica salva neste navegador e dá para desligar quando quiser.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-acao="confirmar-trava"
              onClick={() => setTravaLeitura(true)}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              <Lock className="size-4" aria-hidden /> Sim, travar
            </button>
            <button type="button" data-acao="cancelar-trava" onClick={() => setConfirmando(false)} className="inline-flex h-10 items-center rounded-lg border px-3 text-sm hover:bg-accent">
              Agora não
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Botão discreto que desliga a trava em todos os tópicos. */
function BotaoDesligar() {
  return (
    <button
      type="button"
      data-acao="desligar-trava"
      onClick={() => setTravaLeitura(false)}
      title="Desligar a trava de leitura em todos os tópicos"
      className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md px-2 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
    >
      <LockOpen className="size-3.5" aria-hidden /> Desligar a trava
    </button>
  );
}

export function LeituraAviso() {
  const l = useLeitura();
  if (!l) return null;
  const { meta, segundos, trava, cumprida, motivo, tela, zerar } = l;
  if (!trava) return <SemTrava meta={meta} />;
  if (cumprida)
    return (
      <p data-leitura data-trava-leitura="ligada" data-liberado="true" data-segundos={Math.floor(segundos)} className="flex flex-wrap items-center gap-2 rounded-lg border border-ok/40 bg-ok/10 px-3 py-2 text-sm">
        <LockOpen className="size-4 shrink-0 text-ok" aria-hidden />
        <span>Leitura cumprida: Simular, Quiz e Exercícios estão liberados.</span>
        <span className="ml-auto flex">
          <BotaoDesligar />
          <BotaoZerar zerar={zerar} />
        </span>
      </p>
    );
  const contando = motivo === null;
  return (
    <>
      <div className="space-y-1 rounded-lg border border-hl/50 bg-hl/10 px-3 py-2 text-sm">
        <p className="flex items-center gap-2 font-semibold">
          <Lock className="size-4 shrink-0" aria-hidden /> Leia antes de praticar
          <span className="ml-auto font-normal">
            <BotaoDesligar />
          </span>
        </p>
        <p className="text-[13px]">
          Simular, Quiz e Exercícios abrem depois de <strong>{relogio(meta)}</strong> de leitura, o tempo médio para ler este tópico. O cronômetro só conta com a{" "}
          <strong>aba Ler aberta</strong> e o <strong>texto na tela</strong>, e a <strong>tela não pode apagar</strong>: se apagar, ou se você trocar de aba ou de
          app, ele pausa. O tempo fica salvo neste navegador; Zerar recomeça do início. Você ligou esta trava; ela desliga quando quiser.
        </p>
      </div>
      <div
        data-leitura
        data-trava-leitura="ligada"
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
          <BotaoZerar zerar={zerar} />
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
