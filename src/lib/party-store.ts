"use client";
import { useSyncExternalStore } from "react";
import { limparAjustes, type Ajustes } from "./party-ajustes";
import { AVATARES, N_CORES, TODAS_AULAS, type Avatar } from "./party-jogo";

// O perfil do jogo da party (/grade/party): apelido, avatar, horários em que não pode, limites e respostas às perguntas.
// Fica só neste navegador; vai para a party só quando a pessoa entra numa. As marcas (Paguei, Pagando, Quero) e a
// estrutura não ficam aqui: vêm da /grade, para não haver duas listas para manter.

export interface PartyState {
  apelido: string;
  avatar: Avatar;
  bloqueios: string[]; // blocos "3M1" em que a pessoa não pode
  chMax: number;
  ajustes: Ajustes; // limites, estilo e respostas às perguntas
  semestre: string; // de que semestre são as respostas: no próximo, as turmas são outras
}

export const PARTY_KEY = "caderno:party:v1";
// primeira vez: livre de segunda a sexta, manhã e tarde (a noite e o sábado começam bloqueados)
const BLOQ_PADRAO = TODAS_AULAS.filter((b) => b[1] === "N" || b[0] === "7");
export const partyVazia: PartyState = { apelido: "", avatar: { e: AVATARES[0], c: 0 }, bloqueios: BLOQ_PADRAO, chMax: 360, ajustes: {}, semestre: "" };

let cache: PartyState | null = null;
const listeners = new Set<() => void>();

function load(): PartyState {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(PARTY_KEY);
    const s = raw ? JSON.parse(raw) : null;
    const av = s?.avatar;
    cache = {
      apelido: typeof s?.apelido === "string" ? s.apelido : "",
      avatar: av && AVATARES.includes(av.e) && Number.isInteger(av.c) && av.c >= 0 && av.c < N_CORES ? { e: av.e, c: av.c } : partyVazia.avatar,
      bloqueios: Array.isArray(s?.bloqueios) ? s.bloqueios.filter((b: unknown) => typeof b === "string" && /^[2-7][MTN][1-6]$/.test(b)) : partyVazia.bloqueios,
      chMax: typeof s?.chMax === "number" && s.chMax >= 30 && s.chMax <= 600 ? s.chMax : partyVazia.chMax,
      ajustes: limparAjustes(s?.ajustes),
      semestre: typeof s?.semestre === "string" ? s.semestre : "",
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
