"use client";
import { useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import type { Avatar as AvatarT, EstadoPub } from "@/lib/party-jogo";
import type { Reacao } from "@/lib/party-sessao";

// Peças do jogo da party: o palco escuro (é um jogo, então tem cara de tela de jogo nos dois temas do site),
// avatar, botões com mola, letreiro de cena, confete e as reações que sobem pela tela.

// cores das pessoas: claras o bastante para o palco escuro e distintas entre si
export const CORES = ["#5b9cff", "#ff6fae", "#4fd18b", "#ffb547", "#a78bfa", "#38c7e0", "#ff7a6b", "#a3d65c"];
export const corDe = (c: number) => CORES[((c % CORES.length) + CORES.length) % CORES.length];

export const mola = { type: "spring", stiffness: 380, damping: 26 } as const;
export const molaMole = { type: "spring", stiffness: 160, damping: 18 } as const;

export function Palco({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative isolate min-h-[calc(100dvh-7.5rem)] overflow-hidden bg-[#16130f] text-[#f1e6d0] sm:rounded-2xl sm:border sm:border-[#3a342a]",
        className,
      )}
      data-palco
    >
      {/* fundo: grade de papel quadriculado apagada e um brilho âmbar no alto, como luz de palco */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07]"
        style={{ backgroundImage: "linear-gradient(#f1e6d0 1px, transparent 1px), linear-gradient(90deg, #f1e6d0 1px, transparent 1px)", backgroundSize: "28px 28px" }}
      />
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-[#e6a93f]/15 blur-3xl" />
      {children}
    </div>
  );
}

/** Uma tela do jogo: entra subindo e saindo de foco, sai do mesmo jeito para cima. */
export function Tela({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <motion.section
      key={id}
      data-tela={id}
      initial={{ opacity: 0, y: 28, scale: 0.98, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -28, scale: 0.98, filter: "blur(10px)" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn("mx-auto flex w-full max-w-xl flex-col gap-5 px-4 pb-28 pt-6 sm:px-6", className)}
    >
      {children}
    </motion.section>
  );
}

export function Hud({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("font-mono text-[11px] uppercase tracking-[0.18em] text-[#a99c84]", className)}>{children}</p>;
}

export function Titulo({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("text-3xl font-bold leading-tight tracking-tight sm:text-4xl", className)}>{children}</h2>;
}

/** O avatar de alguém da party pelo apelido; cinza se a pessoa já saiu. */
export function AvatarDe({ estado, apelido, tam = 32 }: { estado: EstadoPub; apelido: string; tam?: number }) {
  const a = estado.jogadores.find((j) => j.apelido === apelido)?.avatar;
  return a ? <Avatar avatar={a} tam={tam} titulo={apelido} /> : <Avatar avatar={{ e: "👤", c: 0 }} tam={tam} titulo={`${apelido} (saiu)`} className="opacity-50 grayscale" />;
}

export function Avatar({ avatar, tam = 44, className, titulo }: { avatar: AvatarT; tam?: number; className?: string; titulo?: string }) {
  return (
    <span
      className={cn("inline-grid shrink-0 place-items-center rounded-full ring-2 ring-black/30", className)}
      style={{ width: tam, height: tam, background: corDe(avatar.c), fontSize: tam * 0.55 }}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
    >
      <span className="leading-none">{avatar.e}</span>
    </span>
  );
}

type Variante = "primario" | "secundario" | "fantasma" | "sim" | "nao";
const VARIANTES: Record<Variante, string> = {
  primario: "bg-[#e6a93f] text-[#16130f] shadow-[0_6px_0_#9b6c1c] active:shadow-[0_2px_0_#9b6c1c] active:translate-y-1",
  secundario: "border border-[#3a342a] bg-[#221e18] text-[#f1e6d0] hover:bg-[#2b2620]",
  fantasma: "text-[#a99c84] hover:text-[#f1e6d0] underline-offset-4 hover:underline",
  sim: "bg-[#4fd18b] text-[#0f1a12] shadow-[0_6px_0_#2b8a55] active:shadow-[0_2px_0_#2b8a55] active:translate-y-1",
  nao: "bg-[#ff7a6b] text-[#1f0f0c] shadow-[0_6px_0_#b04636] active:shadow-[0_2px_0_#b04636] active:translate-y-1",
};

export function Botao({ variante = "primario", className, children, ...p }: Omit<ComponentProps<typeof motion.button>, "children"> & { variante?: Variante; children: ReactNode }) {
  return (
    <motion.button
      type="button"
      whileHover={p.disabled ? undefined : { scale: 1.02 }}
      whileTap={p.disabled ? undefined : { scale: 0.96 }}
      transition={mola}
      className={cn(
        "min-h-12 rounded-xl px-5 text-base font-semibold transition-[box-shadow,transform,background-color] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none",
        VARIANTES[variante],
        className,
      )}
      {...p}
    >
      {children}
    </motion.button>
  );
}

export function Campo({ rotulo, dica, ...p }: ComponentProps<"input"> & { rotulo: string; dica?: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#a99c84]">{rotulo}</span>
      <input
        {...p}
        className={cn(
          "block h-12 w-full rounded-xl border border-[#3a342a] bg-[#0f0d0a] px-3 text-base text-[#f1e6d0] outline-none placeholder:text-[#8d816c] focus:border-[#e6a93f]",
          p.className,
        )}
      />
      {dica && <span className="block text-xs text-[#a99c84]">{dica}</span>}
    </label>
  );
}

/** Letreiro de cena entre fases: ocupa a tela por um instante, como "ROUND 1" de jogo de luta. */
export function Letreiro({ chave, texto, sub, ms = 1500, children }: { chave: string; texto: string; sub?: string; ms?: number; children?: ReactNode }) {
  const [visivel, setVisivel] = useState<string | null>(null);
  const ultimo = useRef<string | null>(null);
  useEffect(() => {
    // mostra uma vez por chave, mas o sumiço é agendado em toda execução: no StrictMode o efeito roda,
    // é desfeito (o timer cancelado) e roda de novo; sem isso o letreiro ficava na tela para sempre
    if (ultimo.current !== chave) {
      ultimo.current = chave;
      setVisivel(chave);
    }
    const t = setTimeout(() => setVisivel((v) => (v === chave ? null : v)), ms);
    return () => clearTimeout(t);
  }, [chave, ms]);
  return (
    <AnimatePresence>
      {visivel === chave && (
        <motion.div
          key={chave}
          className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-[#16130f]/85 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
          data-letreiro={texto}
        >
          <div className="px-6 text-center">
            <motion.p
              className="text-5xl font-black uppercase leading-none tracking-tight text-[#e6a93f] sm:text-7xl"
              initial={{ scale: 2.4, opacity: 0, rotate: -6 }}
              animate={{ scale: 1, opacity: 1, rotate: -2 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
            >
              {texto}
            </motion.p>
            {sub && (
              <motion.p className="mt-3 font-mono text-xs uppercase tracking-[0.3em] text-[#f1e6d0]" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                {sub}
              </motion.p>
            )}
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Confete de papel picado: 36 tiras que caem girando. Só enfeite (aria-hidden). */
export function Confete({ chave }: { chave: string | number }) {
  const pedacos = useMemo(() => {
    // pseudoaleatório com semente na chave: o mesmo resultado não muda a cada render
    let s = String(chave).split("").reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const r = () => ((s = (s * 1103515245 + 12345) >>> 0) / 2 ** 32);
    return Array.from({ length: 36 }, (_, i) => ({ i, x: r() * 100, d: 0.9 + r() * 0.9, rot: r() * 720 - 360, cor: CORES[i % CORES.length], w: 6 + r() * 6, atraso: r() * 0.25 }));
  }, [chave]);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {pedacos.map((p) => (
        <motion.span
          key={`${chave}-${p.i}`}
          className="absolute top-0 block rounded-[2px]"
          style={{ left: `${p.x}%`, width: p.w, height: p.w * 1.8, background: p.cor }}
          initial={{ y: -40, rotate: 0, opacity: 1 }}
          animate={{ y: 700, rotate: p.rot, opacity: [1, 1, 0] }}
          transition={{ duration: p.d * 1.6, delay: p.atraso, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}

/** As reações de todo mundo subindo pela tela, com o apelido de quem mandou. */
export function ReacoesFlutuantes({ reacoes }: { reacoes: Reacao[] }) {
  const [vivas, setVivas] = useState<Reacao[]>([]);
  const visto = useRef(0);
  useEffect(() => {
    const novas = reacoes.filter((r) => r.id > visto.current);
    if (!novas.length) return;
    visto.current = Math.max(...novas.map((r) => r.id));
    setVivas((v) => [...v, ...novas].slice(-14));
    const t = setTimeout(() => setVivas((v) => v.filter((x) => !novas.includes(x))), 2600);
    return () => clearTimeout(t);
  }, [reacoes]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-20 z-30 h-0">
      <AnimatePresence>
        {vivas.map((r) => {
          const x = 12 + ((r.id * 37) % 76);
          return (
            <motion.div
              key={r.id}
              className="absolute bottom-0 flex flex-col items-center"
              style={{ left: `${x}%` }}
              initial={{ y: 0, opacity: 0, scale: 0.4 }}
              animate={{ y: -260, opacity: [0, 1, 1, 0], scale: [0.4, 1.3, 1, 1], x: [0, -12, 10, -6] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.4, ease: "easeOut" }}
              data-reacao={r.e}
            >
              <span className="text-4xl drop-shadow">{r.e}</span>
              <span className="rounded-full px-1.5 text-[10px] font-semibold text-[#16130f]" style={{ background: corDe(r.c) }}>
                {r.de}
              </span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export function BarraReacoes({ reacoes, aoReagir }: { reacoes: string[]; aoReagir: (e: string) => void }) {
  // no máximo uma reação a cada 400 ms: segurar o dedo não inunda a rede
  const ultima = useRef(0);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3">
      <div className="pointer-events-auto flex gap-1 rounded-full border border-[#3a342a] bg-[#0f0d0a]/90 p-1 shadow-lg backdrop-blur" role="group" aria-label="Reações">
        {reacoes.map((e) => (
          <motion.button
            key={e}
            type="button"
            whileTap={{ scale: 1.5, rotate: -12 }}
            transition={mola}
            className="grid size-10 place-items-center rounded-full text-xl hover:bg-white/10"
            aria-label={`Reagir com ${e}`}
            data-reagir={e}
            onClick={() => {
              const agora = Date.now();
              if (agora - ultima.current < 400) return;
              ultima.current = agora;
              aoReagir(e);
            }}
          >
            {e}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/** Avisos que entram de cima ("Bia entrou!") e somem sozinhos. */
export function Avisos({ avisos }: { avisos: { id: number; texto: string; cor?: number }[] }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-14 z-40 flex flex-col items-center gap-2 px-3" aria-live="polite">
      <AnimatePresence>
        {avisos.map((a) => (
          <motion.div
            key={a.id}
            layout
            initial={{ y: -30, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={mola}
            className="rounded-full border border-[#3a342a] bg-[#0f0d0a]/95 px-4 py-1.5 text-sm font-medium shadow-lg"
            style={a.cor !== undefined ? { borderColor: corDe(a.cor) } : undefined}
          >
            {a.texto}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/** Sigla curta de uma matéria para caber na célula da semana: "Cálculo Diferencial e Integral II" → "CDI II". */
export function sigla(nome: string): string {
  const fora = new Set(["de", "da", "do", "das", "dos", "e", "a", "o", "à", "para", "em", "na", "no", "com"]);
  const ps = nome.replace(/[:,()–-]/g, " ").split(/\s+/).filter(Boolean);
  const romano = /^(I|II|III|IV|V|VI)$/.test(ps[ps.length - 1] ?? "") ? ps.pop()! : "";
  const s = ps
    .filter((p) => !fora.has(p.toLowerCase()))
    .map((p) => p[0].toUpperCase())
    .join("")
    .slice(0, 4);
  return romano ? `${s} ${romano}` : s;
}
