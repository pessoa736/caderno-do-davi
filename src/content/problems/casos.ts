// Completa cada problema até ALVO casos de teste com variações dos casos escritos à mão.
// Determinístico (semente = id do problema): a página e o `npm test` veem os mesmos casos.
// Cada número da entrada é multiplicado por um fator entre 0,8 e 1,2, exceto inteiros
// pequenos (|x| ≤ 20: contagens, índices, número de divisões), que ficam como estão.
// A variação só entra se a referência devolve algo finito com a mesma forma e os mesmos
// textos e booleanos do caso de origem (assim um "isostática" continua isostática).
// Nos problemas de UNIFORME (vigas, figuras, polígonos) tudo é multiplicado pelo mesmo
// fator, para a geometria continuar encaixada: carga dentro do vão, semicírculo em cima
// do retângulo, seção x dentro da viga.
import type { Json, Problem, ProblemTest } from "../types";

export const ALVO = 10;

const UNIFORME = new Set([
  "estatica-reacoes-viga",
  "estatica-momento-fletor-max",
  "estatica-engaste",
  "estatica-viga-balanco",
  "estatica-esforcos-secao",
  "estatica-carga-trapezoidal",
  "estatica-tombamento",
  "estatica-centroide-faixas",
  "estatica-centroide-poligono",
  "estatica-centroide-figuras",
  "estatica-produto-composto",
  "estatica-centroide-composto",
  "estatica-inercia-composta",
]);

function semente(s: string): () => number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function sig3(x: number): number {
  if (x === 0) return 0;
  const e = Math.floor(Math.log10(Math.abs(x))) - 2;
  return Number((Math.round(x / 10 ** e) * 10 ** e).toPrecision(3));
}

function escalar(v: Json, f: number): Json {
  if (typeof v === "number") return Number((v * f).toPrecision(10));
  if (Array.isArray(v)) return v.map((x) => escalar(x, f));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, escalar(x, f)]));
  return v;
}

function variar(v: Json, rnd: () => number): Json {
  if (typeof v === "number") {
    if (Number.isInteger(v) && Math.abs(v) <= 20) return v;
    const f = 0.8 + 0.4 * rnd();
    return Number.isInteger(v) ? Math.round(v * f) : sig3(v * f);
  }
  if (Array.isArray(v)) return v.map((x) => variar(x, rnd));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, variar(x, rnd)]));
  return v;
}

/** Mesma forma, mesmos textos e booleanos, todo número finito. */
function mesmaForma(a: Json, b: Json): boolean {
  if (typeof a === "number") return typeof b === "number" && Number.isFinite(b);
  if (a === null || typeof a !== "object") return a === b;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => mesmaForma(x, b[i]));
  if (!b || typeof b !== "object" || Array.isArray(b)) return false;
  const ka = Object.keys(a).sort(), kb = Object.keys(b).sort();
  return ka.join() === kb.join() && ka.every((k) => mesmaForma(a[k], (b as Record<string, Json>)[k]));
}

function rodar(p: Problem, args: Json[]): Json | undefined {
  try {
    const r = p.reference(...structuredClone(args));
    return JSON.parse(JSON.stringify(r)) as Json;
  } catch {
    return undefined;
  }
}

/** Casos gerados para levar `examples + hidden` até ALVO; vão para o fim de `hidden`. */
export function variacoes(p: Problem, alvo = ALVO): ProblemTest[] {
  const base = [...p.examples, ...p.hidden];
  const falta = alvo - base.length;
  if (falta <= 0) return [];
  const rnd = semente(p.id);
  const vistos = new Set(base.map((t) => JSON.stringify(t.args)));
  const out: ProblemTest[] = [];
  for (let k = 0; out.length < falta && k < 40 * alvo; k++) {
    const i = k % base.length;
    const orig = base[i];
    const esperadoOrig = rodar(p, orig.args);
    if (esperadoOrig === undefined) continue;
    const f = Math.round(80 + 40 * rnd()) / 100;
    const args = UNIFORME.has(p.id) ? orig.args.map((a) => escalar(a, f)) : orig.args.map((a) => variar(a, rnd));
    const chave = JSON.stringify(args);
    if (vistos.has(chave)) continue;
    const esp = rodar(p, args);
    if (esp === undefined || !mesmaForma(esperadoOrig, esp)) continue;
    vistos.add(chave);
    out.push({ args, note: `variação do caso ${i + 1}` });
  }
  return out;
}

export function comVariacoes(p: Problem): Problem {
  const extra = variacoes(p);
  return extra.length ? { ...p, hidden: [...p.hidden, ...extra] } : p;
}
