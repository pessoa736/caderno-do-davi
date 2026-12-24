"use client";
import { useSyncExternalStore } from "react";

// Progresso local (localStorage). Repetição espaçada estilo Leitner:
// acertou → sobe de caixa e o próximo encontro fica mais distante; errou → caixa 1, revisa hoje.
export const INTERVALS = [0, 1, 3, 7, 16, 35]; // dias por caixa (índice = caixa)

export interface Card {
  box: number; // 1..5
  due: number; // dia (epoch-day) em que volta
  seen: number;
  right: number;
}
export interface State {
  cards: Record<string, Card>;
  solved: Record<string, number>; // problemId -> timestamp
  quizBest: Record<string, number>; // "subject/topic" -> 0..1
  visited: Record<string, number>;
  leitura?: Record<string, number>; // "subject/topic" -> segundos de leitura já contados; estados antigos não têm
}

// O projeto se chamava Estudos ECT. A chave e o "app" do arquivo de progresso ficam com o nome
// antigo de propósito: trocar apagaria o progresso de quem já usa o site.
const KEY = "estudos-ect:v1";
const empty: State = { cards: {}, solved: {}, quizBest: {}, visited: {} };
let cache: State | null = null;
const listeners = new Set<() => void>();

export const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

function load(): State {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const s = { ...empty, ...(raw ? JSON.parse(raw) : null) };
    // um campo estragado volta vazio em vez de derrubar toda página que mostra o progresso
    for (const k of ["cards", "solved", "quizBest", "visited"] as const) if (!s[k] || typeof s[k] !== "object" || Array.isArray(s[k])) s[k] = {};
    cache = s;
  } catch {
    cache = empty;
  }
  return cache!;
}

function save(next: State) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): State {
  return useSyncExternalStore(subscribe, load, () => empty);
}

export function recordAnswer(qid: string, correct: boolean) {
  const s = load();
  const c = s.cards[qid] ?? { box: 0, due: today(), seen: 0, right: 0 };
  const box = correct ? Math.min(5, c.box + 1) : 1;
  save({
    ...s,
    cards: {
      ...s.cards,
      [qid]: { box, due: today() + (correct ? INTERVALS[box] : 0), seen: c.seen + 1, right: c.right + (correct ? 1 : 0) },
    },
  });
}

export function recordQuiz(key: string, score: number) {
  const s = load();
  if ((s.quizBest[key] ?? -1) >= score) return;
  save({ ...s, quizBest: { ...s.quizBest, [key]: score } });
}

export function markSolved(pid: string) {
  const s = load();
  if (s.solved[pid]) return;
  save({ ...s, solved: { ...s.solved, [pid]: Date.now() } });
}

export function markVisited(key: string) {
  const s = load();
  if (s.visited[key]) return;
  save({ ...s, visited: { ...s.visited, [key]: Date.now() } });
}

/** Segundos de leitura já contados neste tópico, salvos neste navegador. */
export function leituraSalva(key: string): number {
  return load().leitura?.[key] ?? 0;
}

/** Guarda os segundos de leitura do tópico; o cronômetro chama a cada poucos segundos, não a cada batida. */
export function salvarLeitura(key: string, segundos: number) {
  const s = load();
  const n = Math.max(0, Math.round(segundos));
  if (s.leitura?.[key] === n) return;
  save({ ...s, leitura: { ...s.leitura, [key]: n } });
}

/** Zera a leitura do tópico: o cronômetro volta a 0 e as abas de prática voltam a travar. */
export function zerarLeitura(key: string) {
  const s = load();
  if (!s.leitura || !(key in s.leitura)) return;
  const { [key]: _fora, ...resto } = s.leitura;
  save({ ...s, leitura: resto });
}

export function resetAll() {
  save(empty);
}

/** Troca o progresso inteiro, ao carregar um arquivo salvo (página /progresso). */
export function replaceAll(next: State) {
  save({ ...empty, ...next });
}

/** Questões e exercícios dividem a mesma fila; o id diz qual é qual (o `npm test` cobra o prefixo). */
export const ehExercicio = (id: string) => id.startsWith("ex-");

export function dueIds(s: State): string[] {
  const t = today();
  return Object.entries(s.cards)
    .filter(([, c]) => c.due <= t)
    .map(([id]) => id);
}
