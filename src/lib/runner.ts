"use client";
import type { Json } from "@/content/types";
import type { LuaRun, SyntaxIssue } from "@/lib/lua-harness";

// Roda Lua num Web Worker (VM fengari). Worker novo a cada execução: loop infinito
// é morto pelo timeout sem travar a aba. Dois relógios separados: o motor tem `bootMs` para
// carregar (e avisar com {ready}); só então o programa do aluno ganha `timeoutMs` para terminar.
export function runLuaCases(code: string, fn: string, cases: Json[][], timeoutMs = 4000, bootMs = 8000): Promise<LuaRun> {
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
        timer = setTimeout(() => done({ fatal: `Tempo esgotado (${timeoutMs / 1000}s). Tem um laço que nunca termina?` }), timeoutMs);
        w.postMessage({ code, fn, cases });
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

/** Mostra um valor JSON como literal Lua legível, com números arredondados. */
export function luaShow(v: Json | undefined): string {
  if (v === undefined || v === null) return "nil";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(6)));
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return "{ " + v.map(luaShow).join(", ") + " }";
  return "{ " + Object.entries(v).map(([k, x]) => `${/^[A-Za-z_]\w*$/.test(k) ? k : `[${JSON.stringify(k)}]`} = ${luaShow(x)}`).join(", ") + " }";
}
