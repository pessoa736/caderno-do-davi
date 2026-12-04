// Arquivo de progresso: o que sai em "Salvar" e entra em "Carregar" na página /progresso.
// Funções puras, sem tocar no localStorage, para o teste conseguir chamar direto.
import type { Card, State } from "./progress";

export const APP = "estudos-ect";
export const VERSAO = 1;

/** Código salvo de cada problema do Lua Lab (chave `lua:<id>` no localStorage). */
export type LuaSalvo = Record<string, { mode?: string; placed?: number[]; code?: string }>;

export interface ArquivoProgresso {
  app: typeof APP;
  versao: number;
  salvoEm: string; // ISO 8601
  progresso: State;
  lua: LuaSalvo;
}

export function montarArquivo(progresso: State, lua: LuaSalvo, agora = new Date()): ArquivoProgresso {
  return { app: APP, versao: VERSAO, salvoEm: agora.toISOString(), progresso, lua };
}

const obj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v);

/** Só os registros com o formato certo passam; o resto é descartado e contado. */
function filtra<T>(v: unknown, ok: (x: unknown) => x is T, descartados: { n: number }): Record<string, T> {
  const out: Record<string, T> = {};
  if (!obj(v)) return out;
  for (const [k, x] of Object.entries(v)) {
    if (ok(x)) out[k] = x;
    else descartados.n++;
  }
  return out;
}

const isCard = (x: unknown): x is Card =>
  obj(x) && num(x.box) && (x.box as number) >= 0 && (x.box as number) <= 5 && num(x.due) && num(x.seen) && num(x.right) && (x.right as number) <= (x.seen as number);
const isNum = (x: unknown): x is number => num(x);
const isLua = (x: unknown): x is LuaSalvo[string] =>
  obj(x) && (x.code === undefined || typeof x.code === "string") && (x.placed === undefined || (Array.isArray(x.placed) && x.placed.every(Number.isInteger)));

export type Leitura = { ok: true; arquivo: ArquivoProgresso; descartados: number } | { ok: false; erro: string };

/** Lê o texto de um arquivo salvo. Erros dizem o que está errado, sem jargão. */
export function lerArquivo(texto: string): Leitura {
  let d: unknown;
  try {
    d = JSON.parse(texto);
  } catch {
    return { ok: false, erro: "O texto não é um arquivo de progresso: ele precisa começar com { e ter sido gerado em Salvar." };
  }
  if (!obj(d) || d.app !== APP) return { ok: false, erro: "Este arquivo não é deste site." };
  if (!num(d.versao) || (d.versao as number) > VERSAO) return { ok: false, erro: "Este arquivo foi salvo por uma versão mais nova do site. Recarregue a página e tente de novo." };
  if (!obj(d.progresso)) return { ok: false, erro: "O arquivo está incompleto: falta o progresso." };
  const p = d.progresso;
  const descartados = { n: 0 };
  const progresso: State = {
    cards: filtra(p.cards, isCard, descartados),
    solved: filtra(p.solved, isNum, descartados),
    quizBest: filtra(p.quizBest, (x): x is number => num(x) && (x as number) >= 0 && (x as number) <= 1, descartados),
    visited: filtra(p.visited, isNum, descartados),
  };
  const lua = filtra(d.lua, isLua, descartados);
  return { ok: true, arquivo: { app: APP, versao: VERSAO, salvoEm: typeof d.salvoEm === "string" ? d.salvoEm : "", progresso, lua }, descartados: descartados.n };
}

/**
 * Junta dois progressos sem perder nada:
 * - questão: fica o registro de quem a respondeu mais vezes (empate: o que volta mais tarde);
 * - quiz: a melhor nota; problema resolvido e tópico visitado: a data mais antiga.
 */
export function juntar(a: State, b: State): State {
  const cards = { ...a.cards };
  for (const [id, c] of Object.entries(b.cards)) {
    const x = cards[id];
    if (!x || c.seen > x.seen || (c.seen === x.seen && c.due > x.due)) cards[id] = c;
  }
  const menor = (r1: Record<string, number>, r2: Record<string, number>) => {
    const out = { ...r1 };
    for (const [k, v] of Object.entries(r2)) out[k] = k in out ? Math.min(out[k], v) : v;
    return out;
  };
  const quizBest = { ...a.quizBest };
  for (const [k, v] of Object.entries(b.quizBest)) quizBest[k] = Math.max(quizBest[k] ?? 0, v);
  return { cards, solved: menor(a.solved, b.solved), quizBest, visited: menor(a.visited, b.visited) };
}

/** Quanto há num progresso, para mostrar antes de salvar ou carregar. */
export function resumo(p: State, lua: LuaSalvo) {
  return {
    questoes: Object.keys(p.cards).length,
    quizzes: Object.keys(p.quizBest).length,
    problemas: Object.keys(p.solved).length,
    topicos: Object.keys(p.visited).length,
    codigos: Object.values(lua).filter((l) => (l.code ?? "").trim() || (l.placed ?? []).length).length,
  };
}
