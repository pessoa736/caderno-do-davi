"use client";
import type { Json } from "@/content/types";

// Executa o código do aluno num Web Worker isolado (sem DOM, sem acesso ao app),
// com timeout. Cada chamada cria e destrói o worker — loop infinito não trava a aba.
export interface CaseResult {
  value?: Json;
  error?: string;
  logs: string[];
  ms: number;
}

const WORKER_SRC = `
self.onmessage = (e) => {
  const { code, fn, cases } = e.data;
  let f;
  try {
    f = new Function(code + "\\n;return typeof " + fn + " === 'function' ? " + fn + " : undefined;")();
  } catch (err) {
    self.postMessage({ fatal: "Erro de sintaxe: " + (err && err.message) });
    return;
  }
  if (!f) { self.postMessage({ fatal: "Função " + fn + " não encontrada. Não renomeie a função do starter." }); return; }
  const results = [];
  for (const args of cases) {
    const logs = [];
    console.log = (...a) => logs.push(a.map((x) => typeof x === "string" ? x : JSON.stringify(x)).join(" "));
    const t0 = performance.now();
    try {
      const v = f(...structuredClone(args));
      let value;
      try { value = v === undefined ? null : JSON.parse(JSON.stringify(v)); } catch { value = String(v); }
      results.push({ value, logs, ms: performance.now() - t0 });
    } catch (err) {
      results.push({ error: String(err && err.message || err), logs, ms: performance.now() - t0 });
    }
  }
  self.postMessage({ results });
};
`;

export function runCases(code: string, fn: string, cases: Json[][], timeoutMs = 3000): Promise<{ results?: CaseResult[]; fatal?: string }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" }));
    const w = new Worker(url);
    const timer = setTimeout(() => {
      w.terminate();
      URL.revokeObjectURL(url);
      resolve({ fatal: `Tempo esgotado (${timeoutMs / 1000}s). Loop infinito?` });
    }, timeoutMs);
    w.onmessage = (e) => {
      clearTimeout(timer);
      w.terminate();
      URL.revokeObjectURL(url);
      resolve(e.data);
    };
    w.onerror = (e) => {
      clearTimeout(timer);
      w.terminate();
      URL.revokeObjectURL(url);
      resolve({ fatal: e.message });
    };
    w.postMessage({ code, fn, cases });
  });
}
