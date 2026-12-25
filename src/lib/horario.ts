// Horários de turma no formato do SIGAA: "35T12 (22/02/2027 - 10/07/2027)".
// Funções puras, sem React, para o `npm test` chamar direto (imports relativos com .ts).
//
// O código junta dias, turno e aulas: 35T12 = terça (3) e quinta (5), à tarde (T), aulas 1 e 2.
// Dias de 2 (segunda) a 7 (sábado); turnos M (manhã), T (tarde) e N (noite); aulas de 1 a 6 de manhã e à tarde
// e de 1 a 4 à noite. Um horário pode ter vários períodos separados por vírgula, cada um com as datas dele: a
// turma de Termodinâmica ocupa 35M34 só até abril e a de Fluidos usa o mesmo 35M34 de abril em diante, sem choque.
import type { Turma } from "../content/grade/tipos.ts";

export type Turno = "M" | "T" | "N";

/** Um bloco é uma aula: dia, turno e número da aula, escrito como "3T1". */
export type Bloco = string;

export interface Periodo {
  blocos: Bloco[];
  inicio: string; // data ISO, "2027-02-22"
  fim: string;
}

export const DIAS: Record<string, string> = { "2": "segunda", "3": "terça", "4": "quarta", "5": "quinta", "6": "sexta", "7": "sábado" };
const TURNO_NOME: Record<Turno, string> = { M: "de manhã", T: "à tarde", N: "à noite" };
const MAX_AULA: Record<Turno, number> = { M: 6, T: 6, N: 4 };

const CODIGO = /^([2-7]+)([MTN])([1-6]+)$/;
const PERIODO = /^(.+?)\s*\((\d\d)\/(\d\d)\/(\d{4}) - (\d\d)\/(\d\d)\/(\d{4})\)$/;

/** Lê um código como "35T12" e devolve os blocos, em ordem. Lança erro se não for um código válido. */
export function lerCodigo(c: string): Bloco[] {
  const m = CODIGO.exec(c);
  if (!m) throw new Error(`código de horário inválido: "${c}"`);
  const [, dias, turno, aulas] = m as unknown as [string, string, Turno, string];
  for (const a of aulas) if (Number(a) > MAX_AULA[turno]) throw new Error(`"${c}": não existe a aula ${a} no turno ${turno}`);
  const out: Bloco[] = [];
  for (const d of dias) for (const a of aulas) out.push(`${d}${turno}${a}`);
  return out;
}

/** Lê o horário inteiro de uma turma. Vazio = sem horário (turma sem aula marcada). Lança erro se não entender. */
export function lerHorario(s: string): Periodo[] {
  const t = s.trim();
  if (!t) return [];
  return t.split(/,\s*/).map((parte) => {
    const m = PERIODO.exec(parte.trim());
    if (!m) throw new Error(`período de horário sem datas: "${parte}"`);
    const [, codigos, d1, m1, a1, d2, m2, a2] = m;
    const blocos = [...new Set(codigos.trim().split(/\s+/).flatMap(lerCodigo))].sort(ordemBloco);
    const inicio = `${a1}-${m1}-${d1}`;
    const fim = `${a2}-${m2}-${d2}`;
    if (fim < inicio) throw new Error(`período que termina antes de começar: "${parte}"`);
    return { blocos, inicio, fim };
  });
}

const TURNO_ORDEM: Record<string, number> = { M: 0, T: 1, N: 2 };
/** Ordem da semana: dia, depois turno, depois aula. */
export const ordemBloco = (a: Bloco, b: Bloco) =>
  Number(a[0]) - Number(b[0]) || TURNO_ORDEM[a[1]] - TURNO_ORDEM[b[1]] || Number(a.slice(2)) - Number(b.slice(2));

/** Blocos em que as duas turmas se chocam: mesma aula em períodos que se sobrepõem nas datas. Vazio = sem choque. */
export function choque(a: Periodo[], b: Periodo[]): Bloco[] {
  const out = new Set<Bloco>();
  for (const p of a)
    for (const q of b) {
      if (p.fim < q.inicio || q.fim < p.inicio) continue;
      const qs = new Set(q.blocos);
      for (const x of p.blocos) if (qs.has(x)) out.add(x);
    }
  return [...out].sort(ordemBloco);
}

const lista = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} e ${xs[xs.length - 1]}`);

/** "terça e quinta à tarde (T12)". Agrupa os dias que têm as mesmas aulas no mesmo turno. */
export function descreverBlocos(blocos: Bloco[]): string {
  // turno → aulas → dias
  const grupos = new Map<string, string[]>();
  const porDiaTurno = new Map<string, string[]>();
  for (const b of [...blocos].sort(ordemBloco)) {
    const k = b.slice(0, 2);
    porDiaTurno.set(k, [...(porDiaTurno.get(k) ?? []), b.slice(2)]);
  }
  for (const [dt, aulas] of porDiaTurno) {
    const k = `${dt[1]}${aulas.join("")}`;
    grupos.set(k, [...(grupos.get(k) ?? []), dt[0]]);
  }
  return [...grupos.entries()]
    .sort((x, y) => Number(x[1][0]) - Number(y[1][0]) || TURNO_ORDEM[x[0][0]] - TURNO_ORDEM[y[0][0]])
    .map(([k, dias]) => `${lista(dias.map((d) => DIAS[d]))} ${TURNO_NOME[k[0] as Turno]} (${k})`)
    .join("; ");
}

const dataCurta = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const dias = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86_400_000;
// muitas turmas do semestre inteiro acabam uma semana antes do último dia letivo: duas semanas de folga não contam
const FOLGA = 14;
const SEGUIDO = 7; // dias entre um período e o próximo para a aula contar como a mesma, sem parar

/**
 * As aulas da turma com as datas de cada uma. O SIGAA escreve um laboratório como três períodos (quarta e sexta; as duas
 * mais a segunda; quarta e sexta de novo): aqui quarta e sexta viram um trecho só, e a segunda, outro.
 */
export function trechosDoHorario(ps: Periodo[]): { blocos: Bloco[]; datas: [inicio: string, fim: string][] }[] {
  const porBloco = new Map<Bloco, [string, string][]>();
  for (const p of [...ps].sort((a, b) => a.inicio.localeCompare(b.inicio)))
    for (const b of p.blocos) {
      const datas = porBloco.get(b) ?? [];
      const ultima = datas[datas.length - 1];
      if (!ultima || dias(ultima[1], p.inicio) > SEGUIDO) datas.push([p.inicio, p.fim]);
      else if (p.fim > ultima[1]) ultima[1] = p.fim;
      porBloco.set(b, datas);
    }
  const trechos = new Map<string, { blocos: Bloco[]; datas: [string, string][] }>();
  for (const [b, datas] of porBloco) {
    const t = trechos.get(datas.join()) ?? { blocos: [], datas };
    t.blocos.push(b);
    trechos.set(datas.join(), t);
  }
  return [...trechos.values()].map((t) => ({ ...t, blocos: t.blocos.sort(ordemBloco) })).sort((a, b) => a.datas[0][0].localeCompare(b.datas[0][0]) || ordemBloco(a.blocos[0], b.blocos[0]));
}

/**
 * O horário em português: "terça e quinta à tarde (T12)". Com "até 24/04", "a partir de 26/04" ou "de 29/03 a 15/05"
 * quando a aula não ocupa o semestre inteiro (mais de duas semanas de diferença).
 */
export function descreverHorario(ps: Periodo[], semestre?: { inicio: string; fim: string }): string {
  if (ps.length === 0) return "sem horário marcado";
  const ini = semestre?.inicio ?? ps[0].inicio;
  const fim = semestre?.fim ?? ps[ps.length - 1].fim;
  return trechosDoHorario(ps)
    .map(({ blocos, datas }) => {
      const quando = datas.flatMap(([a, b]) => {
        const cedo = dias(ini, a) > FOLGA;
        const tarde = dias(b, fim) > FOLGA;
        return cedo && tarde ? [`de ${dataCurta(a)} a ${dataCurta(b)}`] : cedo ? [`a partir de ${dataCurta(a)}`] : tarde ? [`até ${dataCurta(b)}`] : [];
      });
      return [descreverBlocos(blocos), ...(quando.length ? [lista(quando)] : [])].join(", ");
    })
    .join(" · ");
}

export interface TurmaLida extends Turma {
  periodos: Periodo[];
}

/** Turmas por código de componente, com o horário já lido. Lança erro se algum horário não for entendido. */
export function turmasPorCodigo(ts: Turma[]): Map<string, TurmaLida[]> {
  const m = new Map<string, TurmaLida[]>();
  for (const t of ts) m.set(t.code, [...(m.get(t.code) ?? []), { ...t, periodos: lerHorario(t.horario) }]);
  return m;
}

/** Primeiro e último dia de aula do semestre, pelas próprias turmas (o calendário oficial não é raspado). */
export function limitesDoSemestre(ts: { periodos: Periodo[] }[]): { inicio: string; fim: string } | null {
  let inicio = "";
  let fim = "";
  for (const t of ts)
    for (const p of t.periodos) {
      if (!inicio || p.inicio < inicio) inicio = p.inicio;
      if (!fim || p.fim > fim) fim = p.fim;
    }
  return inicio ? { inicio, fim } : null;
}

/** Situação das turmas em relação a hoje (data ISO): antes das aulas, durante ou depois do fim do semestre. */
export function situacaoDoSemestre(lim: { inicio: string; fim: string } | null, hoje: string): "futuro" | "andamento" | "passado" {
  if (!lim || hoje < lim.inicio) return "futuro";
  return hoje > lim.fim ? "passado" : "andamento";
}

/**
 * Turmas de um componente. Componente dividido em partes (DCA3301 = DCA3301.0 teoria + DCA3301.1 prática) tem
 * turma só nas partes: aí vêm as das partes, cada uma com o nome da parte ("Teoria", "Prática").
 */
export function turmasDoComponente(por: Map<string, TurmaLida[]>, code: string): (TurmaLida & { parte?: string })[] {
  const diretas = por.get(code);
  if (diretas?.length) return diretas;
  return [...por.keys()]
    .filter((k) => k.startsWith(`${code}.`))
    .sort()
    .flatMap((k) => por.get(k)!.map((t) => ({ ...t, parte: t.nome.includes(" - ") ? t.nome.split(" - ").pop()!.toLowerCase() : k })));
}
