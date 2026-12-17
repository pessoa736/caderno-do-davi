"use client";
import { useSyncExternalStore } from "react";

// Trava da leitura: escolha de cada pessoa, desligada por padrão. Ligada, Simular, Quiz e Exercícios só abrem depois
// do tempo médio de leitura do tópico. Vale para todos os tópicos e fica neste navegador (não vai no arquivo de /progresso).
const KEY = "caderno:trava-leitura:v1";
const ouvintes = new Set<() => void>();

function ler(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function setTravaLeitura(ligada: boolean) {
  try {
    if (ligada) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {}
  ouvintes.forEach((f) => f());
}

function assinar(f: () => void) {
  ouvintes.add(f);
  const st = (e: StorageEvent) => e.key === KEY && f();
  window.addEventListener("storage", st);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("storage", st);
  };
}

/** true quando a pessoa escolheu travar a prática até cumprir a leitura. No HTML estático é sempre false. */
export function useTravaLeitura(): boolean {
  return useSyncExternalStore(assinar, ler, () => false);
}
