"use client";
import type { Json } from "@/content/types";
import type { LivreRun, LuaRun, SyntaxIssue } from "@/lib/lua-harness";

// Roda Lua num Web Worker (VM fengari). O laço sem fim é parado pela própria VM, no prazo, e o erro diz a linha; se nem isso
// parar o programa, o relógio daqui, um pouco mais longo, mata o worker. O motor tem o relógio dele para carregar (e avisar
// com {ready}): só então o do programa começa.
const PRAZO_LAB = 4; // segundos
const PRAZO_LIVRE = 10;
const FOLGA = 1500;
const passou = (s: number) => `Passou de ${s} segundos. Tem um laço que nunca termina?`;

/** Um problema do Lua Lab. Worker novo a cada execução. */
export function runLuaCases(code: string, fn: string, cases: Json[][], bootMs = 8000): Promise<LuaRun> {
  return new Promise((resolve) => {
    const w = new Worker(new URL("../workers/lua.worker.ts", import.meta.url));
    let timer: ReturnType<typeof setTimeout> | undefined;
    const done = (r: LuaRun) => {
      clearTimeout(timer);
      w.terminate();
      resolve(r);
    };
    timer = setTimeout(() => done({ fatal: "O motor Lua não carregou. Recarregue a página; se persistir o problema é do site, não do seu código." }), bootMs);
    w.onmessage = (e) => {
      if (e.data?.ready) {
        clearTimeout(timer);
        timer = setTimeout(() => done({ fatal: passou(PRAZO_LAB) }), PRAZO_LAB * 1000 + FOLGA);
        w.postMessage({ code, fn, cases, segundos: PRAZO_LAB });
        return;
      }
      done(e.data);
    };
    w.onerror = (e) => done({ fatal: e.message || "erro no worker" });
  });
}

// Checagem de sintaxe do editor: um worker só, que fica vivo (compilar não executa o código da pessoa,
// então não há laço infinito para matar). Cada pedido leva um id; a resposta mais nova é a que vale.
let checker: Worker | null = null;
let seq = 0;
const pendentes = new Map<number, (r: SyntaxIssue | null) => void>();
export function checarSintaxe(code: string): Promise<SyntaxIssue | null> {
  if (!checker) {
    checker = new Worker(new URL("../workers/lua.worker.ts", import.meta.url));
    checker.onmessage = (e) => {
      if (typeof e.data?.id !== "number") return; // o {ready} do começo
      pendentes.get(e.data.id)?.(e.data.syntax ?? null);
      pendentes.delete(e.data.id);
    };
  }
  const id = ++seq;
  return new Promise((res) => {
    pendentes.set(id, res);
    checker!.postMessage({ check: code, id });
  });
}

// Playground: um worker só, que fica de um programa para o outro (carregar o motor é o que mais demora), e um programa por
// vez. Parar mata o worker, porque ele não ouve nada enquanto roda; o próximo já nasce.
export type FimLivre = LivreRun & { parado?: boolean };
let livre: { w: Worker; pronto: Promise<boolean> } | null = null;
let atual: ((r: FimLivre) => void) | null = null;

/** Deixa o motor carregado, para o primeiro Rodar sair na hora. */
export function prepararLivre() {
  if (livre) return livre;
  const w = new Worker(new URL("../workers/lua.worker.ts", import.meta.url));
  const pronto = new Promise<boolean>((ok) => {
    const t = setTimeout(() => ok(false), 15_000);
    w.onmessage = () => (clearTimeout(t), ok(true)); // o {ready} do começo
    w.onerror = () => (clearTimeout(t), ok(false));
  });
  return (livre = { w, pronto });
}
function matar(r: FimLivre) {
  livre?.w.terminate();
  livre = null;
  atual?.(r);
  atual = null;
}
export const pararLivre = () => atual && matar({ saida: [], parado: true });
/** Quando a página do playground sai da tela, o motor sai da memória. */
export const soltarLivre = () => matar({ saida: [], parado: true });

export async function rodarPrograma(codigo: string, fontes: Record<string, string>): Promise<FimLivre> {
  pararLivre();
  const motor = prepararLivre();
  const fim = new Promise<FimLivre>((ok) => (atual = ok));
  if (!(await motor.pronto)) {
    if (livre === motor) matar({ saida: [], erro: "O motor Lua não carregou. Recarregue a página; se persistir, o problema é do site, não do seu código." });
    return fim;
  }
  if (livre !== motor) return fim; // pararam enquanto carregava
  const t = setTimeout(() => livre === motor && matar({ saida: [], erro: passou(PRAZO_LIVRE) }), PRAZO_LIVRE * 1000 + FOLGA);
  const acaba = (r: FimLivre) => {
    if (livre !== motor) return;
    atual?.(r);
    atual = null;
  };
  motor.w.onmessage = (e) => acaba(e.data);
  motor.w.onerror = (e) => (e.preventDefault(), matar({ saida: [], erro: e.message || "erro no motor" }));
  motor.w.postMessage({ livre: codigo, fontes, segundos: PRAZO_LIVRE });
  const r = await fim;
  clearTimeout(t);
  return r;
}

/** Mostra um valor JSON como literal Lua legível, com números arredondados. */
export function luaShow(v: Json | undefined): string {
  if (v === undefined || v === null) return "nil";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(6)));
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return "{ " + v.map(luaShow).join(", ") + " }";
  return "{ " + Object.entries(v).map(([k, x]) => `${/^[A-Za-z_]\w*$/.test(k) ? k : `[${JSON.stringify(k)}]`} = ${luaShow(x)}`).join(", ") + " }";
}
