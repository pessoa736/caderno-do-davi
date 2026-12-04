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
    cache = raw ? { ...empty, ...JSON.parse(raw) } : empty;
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

export function resetAll() {
  save(empty);
}

/** Troca o progresso inteiro, ao carregar um arquivo salvo (página /progresso). */
export function replaceAll(next: State) {
  save({ ...empty, ...next });
}

export function dueIds(s: State): string[] {
  const t = today();
  return Object.entries(s.cards)
    .filter(([, c]) => c.due <= t)
    .map(([id]) => id);
}
