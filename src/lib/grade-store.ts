"use client";
import { useSyncExternalStore } from "react";
import { ehEstrutura, type EstruturaId } from "@/content/grade/tipos";
import { GRADE_KEY } from "@/lib/antes-da-pintura";
import { MAX_PREFERIDOS } from "@/lib/docentes";
import type { PerfilId, Situacao } from "@/lib/grade";

// O que a pessoa marcou na página /grade. Fica só neste navegador, como o resto do progresso,
// e vai junto no arquivo de /progresso (campo `grade`).

export type Marca = "feita" | "cursando" | "quero";

export interface LinhaSalva {
  id: string;
  code: string; // vazio se a pessoa digitou uma matéria fora da grade
  nome: string;
  ch: number;
  nota: string; // texto do campo, para não brigar com vírgula enquanto digita
  situacao: Situacao;
  periodo?: string; // quando veio do PDF do histórico
}

export interface GradeState {
  estrutura: EstruturaId;
  marcas: Record<string, Marca>;
  meta: number; // semestres que faltam
  chMax: number; // 0 = usar o teto da estrutura
  periodos: number; // P digitado à mão (só vale com pManual)
  pManual: boolean; // false = P contado pelos períodos das matérias
  contarAtual: boolean; // o semestre atual entra no P (e as matérias dele, nos índices)
  contarCursando: boolean; // no plano, o que está sendo cursado conta como pago a partir do próximo semestre
  perfil: PerfilId; // ritmo do plano; "personalizado" usa meta e chMax
  linhas: LinhaSalva[];
  professores?: string[]; // ids dos professores de que a pessoa gosta (src/content/grade/docentes.ts)
  comecou?: boolean; // já passou pelo "Comece por aqui": quem está no 1º semestre não tem nada para marcar
}

export const gradeVazia: GradeState = { estrutura: "generalista", marcas: {}, meta: 4, chMax: 0, periodos: 0, pManual: false, contarAtual: false, contarCursando: true, perfil: "adequado", linhas: [] };

let cache: GradeState | null = null;
const listeners = new Set<() => void>();

function load(): GradeState {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(GRADE_KEY);
    const salvo = raw ? JSON.parse(raw) : null;
    // grade salva antes dos perfis: fica no personalizado, com a meta e o teto que a pessoa já tinha escolhido
    cache = salvo ? { ...gradeVazia, perfil: "personalizado", ...salvo } : gradeVazia;
    if (!ehEstrutura(cache!.estrutura)) cache = { ...cache!, estrutura: "generalista" };
    if (!cache!.marcas || typeof cache!.marcas !== "object" || Array.isArray(cache!.marcas)) cache = { ...cache!, marcas: {} };
    if (!Array.isArray(cache!.linhas)) cache = { ...cache!, linhas: [] };
    // salvo antes do P automático: quem digitou um P e tem matéria sem período continua com o P dela
    if (salvo && !("pManual" in salvo) && cache!.periodos > 0 && cache!.linhas.some((l) => !l.periodo)) cache = { ...cache!, pManual: true };
  } catch {
    cache = gradeVazia;
  }
  return cache!;
}

function save(next: GradeState) {
  cache = next;
  esquecerFeito(); // o "antes" guardado é do estado anterior a esta mudança: desfazer depois dela apagaria as duas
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
      esquecerFeito(); // outra aba mudou a grade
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

/** Muda a grade. Com `feito`, a mudança pode ser desfeita por alguns segundos, e o texto diz o que mudou. */
export function setGrade(patch: Partial<GradeState>, feito?: string) {
  const antes = load();
  save({ ...antes, ...patch });
  if (feito) registrar(feito, antes);
}

const MARCOU: Record<Marca, string> = { feita: "como paga", cursando: "como pagando", quero: "como quero" };

/** Alterna a marca: tocar de novo na mesma marca tira. `nome` é o da matéria, para o aviso de desfazer. */
export function marcar(code: string, m: Marca, nome: string) {
  const s = load();
  const marcas = { ...s.marcas };
  const tira = marcas[code] === m;
  if (tira) delete marcas[code];
  else marcas[code] = m;
  setGrade({ marcas }, tira ? `Tirei a marca de ${nome}.` : `${nome}, marcada ${MARCOU[m]}.`);
}

// ---------------------------------------------------------------- desfazer
// Errar não custa nada: cada mudança guarda a grade de antes, e o aviso no pé da página (desfazer.tsx) volta a ela.
// Só a última, e só enquanto a página está aberta.

export interface Feito {
  n: number;
  texto: string;
  antes: GradeState;
}
let feito: Feito | null = null;
let nFeito = 0;
const ouvintesFeito = new Set<() => void>();
const mudaFeito = (f: Feito | null) => {
  feito = f;
  ouvintesFeito.forEach((l) => l());
};
function registrar(texto: string, antes: GradeState) {
  mudaFeito({ n: ++nFeito, texto, antes });
}
export function useFeito(): Feito | null {
  return useSyncExternalStore(
    (l) => {
      ouvintesFeito.add(l);
      return () => ouvintesFeito.delete(l);
    },
    () => feito,
    () => null,
  );
}
export function desfazer() {
  if (feito) save(feito.antes);
}
export function esquecerFeito() {
  if (feito) mudaFeito(null);
}

/** Marca ou tira um professor da lista dos que a pessoa gosta. */
export function alternarProfessor(id: string) {
  const s = load();
  const atual = s.professores ?? [];
  if (!atual.includes(id) && atual.length >= MAX_PREFERIDOS) return;
  save({ ...s, professores: atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id] });
}

export function lerGradeSalva(): GradeState {
  return load();
}

export function trocarGrade(next: GradeState) {
  save({ ...gradeVazia, ...next });
}
