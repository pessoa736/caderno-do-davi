"use client";
import { useSyncExternalStore } from "react";

// O que a pessoa preencheu na página /grade/party: apelido, horários em que não pode, teto de horas e os códigos
// de perfil dos amigos. Fica só neste navegador. As marcas (Paguei, Pagando, Quero) e a estrutura não ficam aqui:
// vêm da /grade, para não haver duas listas para manter.

export interface PartyState {
  apelido: string;
  bloqueios: string[]; // blocos "3M1"
  chMax: number;
  amigos: string[]; // códigos de perfil, como chegaram no link
}

export const PARTY_KEY = "caderno:party:v1";
export const partyVazia: PartyState = { apelido: "", bloqueios: [], chMax: 360, amigos: [] };

let cache: PartyState | null = null;
const listeners = new Set<() => void>();

function load(): PartyState {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(PARTY_KEY);
    const s = raw ? JSON.parse(raw) : null;
    cache = {
      apelido: typeof s?.apelido === "string" ? s.apelido : "",
      bloqueios: Array.isArray(s?.bloqueios) ? s.bloqueios.filter((b: unknown) => typeof b === "string" && /^[2-7][MTN][1-6]$/.test(b)) : [],
      chMax: typeof s?.chMax === "number" && s.chMax >= 30 && s.chMax <= 600 ? s.chMax : partyVazia.chMax,
      amigos: Array.isArray(s?.amigos) ? s.amigos.filter((a: unknown) => typeof a === "string" && /^[A-Za-z0-9_-]+$/.test(a)) : [],
    };
  } catch {
    cache = partyVazia;
  }
  return cache!;
}

function save(next: PartyState) {
  cache = next;
  try {
    localStorage.setItem(PARTY_KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === PARTY_KEY) {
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

export function useParty(): PartyState {
  return useSyncExternalStore(subscribe, load, () => partyVazia);
}

export function setParty(patch: Partial<PartyState>) {
  save({ ...load(), ...patch });
}

/** O estado atual, fora do React (para quem roda num efeito com o estado de um render antigo). */
export function lerParty(): PartyState {
  return load();
}
