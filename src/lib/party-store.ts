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
  chMax: number; // horas de aula no semestre: 0 = automático (tetoDeHoras, em party.ts), SEM_TETO = só o teto do SIGAA
  ajustes: Ajustes; // limites, estilo e respostas às perguntas
  semestre: string; // de que semestre são as respostas: no próximo, as turmas são outras
}

export const PARTY_KEY = "caderno:party:v1";
export const SEM_TETO = 600;
// primeira vez: livre de segunda a sexta, manhã e tarde (a noite e o sábado começam bloqueados)
const BLOQ_PADRAO = TODAS_AULAS.filter((b) => b[1] === "N" || b[0] === "7");
export const partyVazia: PartyState = { apelido: "", avatar: { e: AVATARES[0], c: 0 }, bloqueios: BLOQ_PADRAO, chMax: 0, ajustes: {}, semestre: "" };

/** As horas salvas. Antes do automático, 360 era o padrão de quem não mexeu, e o ajuste ia de 30 em 30: hoje é de 60 em 60. */
function horasSalvas(s: { chMax?: unknown; auto?: unknown } | null): number {
  const h = s?.chMax;
  if (typeof h !== "number" || !(h >= 30 && h <= SEM_TETO)) return partyVazia.chMax;
  if (s?.auto === true) return h;
  return h === 360 ? 0 : h >= 480 ? SEM_TETO : 60 * Math.max(2, Math.round(h / 60));
}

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
      chMax: horasSalvas(s),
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
    localStorage.setItem(PARTY_KEY, JSON.stringify({ ...next, auto: true }));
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
