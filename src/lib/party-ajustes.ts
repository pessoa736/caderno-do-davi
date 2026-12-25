// O que a pessoa pede para a própria agenda na party, além dos horários livres: limites por dia e por semana, o jeito
// da semana e as respostas às perguntas sobre as turmas sugeridas.
// Funções puras, sem React nem localStorage, para o `npm test` chamar direto (imports relativos com .ts).
import type { Periodo } from "./horario.ts";

/** O que pesa mais: menos dias de aula, dias mais leves ou aulas sem buraco no meio. Ausente = equilibrado. */
export type Estilo = "dias" | "leve" | "janela";
export const ESTILOS: Estilo[] = ["dias", "leve", "janela"];

export interface Ajustes {
  diaN?: number; // máximo de matérias num dia
  diaH?: number; // máximo de horas de aula num dia (cada aula da grade conta 1 h)
  semN?: number; // máximo de matérias numa semana
  semMin?: number; // mínimo de matérias no semestre
  estilo?: Estilo;
  aceitas?: Record<string, string>; // code → turma que a pessoa quis
  rejeitadas?: string[]; // "code/turma" que a pessoa não quer
  puladas?: string[]; // matérias que a pessoa não quer pagar agora
  soMinhas?: true; // só as optativas que ela marcou ou escolheu: o site não sugere outras
  sugeridas?: string[]; // as que o site sugere a ela, da que mais combina para a que menos (party-optativas.ts)
}

export const FAIXA = { diaN: [1, 6], diaH: [2, 12], semN: [1, 12], semMin: [1, 12] } as const;
const CODE = /^[A-Z]{3}\d{4}(\.\d)?$/;
const TURMA = /^\d\d[A-Z]?(\+\d\d[A-Z]?){0,3}$/;
const MAX_LISTA = 200;
export const MAX_SUGERIDAS = 20;

const obj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const chaveOk = (s: unknown): s is string => {
  if (typeof s !== "string") return false;
  const i = s.indexOf("/");
  return i > 0 && CODE.test(s.slice(0, i)) && TURMA.test(s.slice(i + 1));
};

/** Ajustes vindos de fora (navegador, link, rede): só passa o que tem o formato certo. Campo vazio some. */
export function limparAjustes(v: unknown): Ajustes {
  const out: Ajustes = {};
  if (!obj(v)) return out;
  for (const k of ["diaN", "diaH", "semN", "semMin"] as const) {
    const x = v[k];
    if (Number.isInteger(x) && (x as number) >= FAIXA[k][0] && (x as number) <= FAIXA[k][1]) out[k] = x as number;
  }
  if (out.semMin !== undefined && out.semN !== undefined && out.semMin > out.semN) out.semMin = out.semN;
  if (ESTILOS.includes(v.estilo as Estilo)) out.estilo = v.estilo as Estilo;
  if (v.soMinhas === true) out.soMinhas = true;
  if (obj(v.aceitas)) {
    const a = Object.entries(v.aceitas).filter((e): e is [string, string] => CODE.test(e[0]) && typeof e[1] === "string" && TURMA.test(e[1])).slice(0, MAX_LISTA);
    if (a.length) out.aceitas = Object.fromEntries(a);
  }
  if (Array.isArray(v.rejeitadas)) {
    const r = [...new Set(v.rejeitadas.filter(chaveOk))].slice(0, MAX_LISTA);
    if (r.length) out.rejeitadas = r;
  }
  for (const [k, max] of [["puladas", MAX_LISTA], ["sugeridas", MAX_SUGERIDAS]] as const) {
    const l = v[k];
    const p = Array.isArray(l) ? [...new Set(l.filter((x): x is string => typeof x === "string" && CODE.test(x)))].slice(0, max) : [];
    if (p.length) out[k] = p;
  }
  return out;
}

export interface Carga {
  diaN: number;
  diaH: number;
  semN: number;
}

/**
 * O pior dia e a pior semana de um conjunto de turmas. Turma que só ocupa parte do semestre conta só nas datas dela:
 * Termodinâmica até abril e Fluidos de abril em diante, no mesmo horário, são uma matéria por semana, não duas.
 * A carga só aumenta quando alguma turma começa, então basta olhar as datas de início.
 */
export function carga(turmas: { periodos: Periodo[] }[]): Carga {
  const out: Carga = { diaN: 0, diaH: 0, semN: 0 };
  const inicios = new Set(turmas.flatMap((t) => t.periodos.map((p) => p.inicio)));
  for (const s of inicios) {
    const n: Record<string, number> = {};
    const h: Record<string, number> = {};
    let materias = 0;
    for (const t of turmas) {
      const blocos = new Set<string>();
      for (const p of t.periodos) if (p.inicio <= s && s <= p.fim) for (const b of p.blocos) blocos.add(b);
      if (!blocos.size) continue;
      materias++;
      const dias = new Set<string>();
      for (const b of blocos) {
        h[b[0]] = (h[b[0]] ?? 0) + 1;
        dias.add(b[0]);
      }
      for (const d of dias) n[d] = (n[d] ?? 0) + 1;
    }
    out.semN = Math.max(out.semN, materias);
    for (const d in h) {
      out.diaH = Math.max(out.diaH, h[d]);
      out.diaN = Math.max(out.diaN, n[d]);
    }
  }
  return out;
}

export const temLimite = (a: Ajustes | undefined): boolean => !!a && (a.diaN !== undefined || a.diaH !== undefined || a.semN !== undefined);

/** O limite que essas turmas estouram, em palavras, ou null se cabem. */
export function estoura(a: Ajustes | undefined, turmas: { periodos: Periodo[] }[]): string | null {
  if (!temLimite(a)) return null;
  const c = carga(turmas);
  const mat = (n: number) => `${n} ${n === 1 ? "matéria" : "matérias"}`;
  if (a!.diaN !== undefined && c.diaN > a!.diaN) return `limite de ${mat(a!.diaN)} por dia`;
  if (a!.diaH !== undefined && c.diaH > a!.diaH) return `limite de ${a!.diaH} h de aula por dia`;
  if (a!.semN !== undefined && c.semN > a!.semN) return `limite de ${mat(a!.semN)} por semana`;
  return null;
}

const ORDEM: Record<string, number> = { M: 0, T: 6, N: 12 };
export const DIA_LEVE = 4; // até aqui um dia é leve
export const DIA_CHEIO = 8; // e daqui em diante é cheio demais, menos para quem pediu para ir menos dias

/** Pontos por dia livre em cada estilo; o equilibrado é o peso que a party sempre teve. */
export const pesoDiaLivre = (e: Estilo | undefined): number => (e === "dias" ? 8 : e === "leve" ? 0 : 3);

/** Desconto (zero ou negativo) do estilo: aulas além de 8 no dia (4 no leve), e aulas vagas entre a primeira e a última. */
export function pontosEstilo(e: Estilo | undefined, turmas: { periodos: Periodo[] }[]): number {
  if (e === "dias") return 0;
  const porDia: Record<string, Set<number>> = {};
  for (const t of turmas) for (const p of t.periodos) for (const b of p.blocos) (porDia[b[0]] ??= new Set()).add(ORDEM[b[1]] + Number(b.slice(2)));
  let soma = 0;
  for (const s of Object.values(porDia)) soma += Math.max(0, s.size - (e === "leve" ? DIA_LEVE : DIA_CHEIO)) + (e === "janela" ? Math.max(...s) - Math.min(...s) + 1 - s.size : 0);
  return -1.5 * soma;
}
