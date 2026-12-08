"use client";
import { useSyncExternalStore } from "react";
import type { EstruturaId } from "@/content/grade/tipos";
import type { Situacao } from "@/lib/grade";

// O que a pessoa marcou na página /grade. Fica só neste navegador, como o resto do progresso,
// e vai junto no arquivo de /progresso (campo `grade`).

export type Marca = "feita" | "quero";

export interface LinhaSalva {
  id: string;
  code: string; // vazio se a pessoa digitou uma matéria fora da grade
  nome: string;
  ch: number;
  nota: string; // texto do campo, para não brigar com vírgula enquanto digita
  situacao: Situacao;
}

export interface GradeState {
  estrutura: EstruturaId;
  marcas: Record<string, Marca>;
  meta: number; // semestres que faltam
  chMax: number; // 0 = usar o teto da estrutura
  periodos: number; // períodos já cursados (P do FEPL)
  linhas: LinhaSalva[];
}

export const GRADE_KEY = "caderno:grade:v1";
export const gradeVazia: GradeState = { estrutura: "generalista", marcas: {}, meta: 4, chMax: 0, periodos: 0, linhas: [] };

let cache: GradeState | null = null;
const listeners = new Set<() => void>();

function load(): GradeState {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(GRADE_KEY);
    cache = raw ? { ...gradeVazia, ...JSON.parse(raw) } : gradeVazia;
  } catch {
    cache = gradeVazia;
  }
  return cache!;
}

function save(next: GradeState) {
  cache = next;
  try {
    localStorage.setItem(GRADE_KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === GRADE_KEY) {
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

export function useGrade(): GradeState {
  return useSyncExternalStore(subscribe, load, () => gradeVazia);
}

export function setGrade(patch: Partial<GradeState>) {
  save({ ...load(), ...patch });
}

/** Alterna a marca: tocar de novo na mesma marca tira. */
export function marcar(code: string, m: Marca) {
  const s = load();
  const marcas = { ...s.marcas };
  if (marcas[code] === m) delete marcas[code];
  else marcas[code] = m;
  save({ ...s, marcas });
}

export function lerGradeSalva(): GradeState {
  return load();
}

export function trocarGrade(next: GradeState) {
  save({ ...gradeVazia, ...next });
}
