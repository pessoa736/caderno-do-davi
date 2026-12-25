// As turmas do próximo semestre no plano: o que não abriu e se o que o plano pôs nele cabe sem choque de horário.
// Funções puras, para o `npm test` e o E2E chamarem direto.
import type { Grade } from "./grade.ts";
import { choque, turmasDoComponente, type Periodo, type TurmaLida } from "./horario.ts";
import { opcoesDeTurma } from "./party.ts";

/** Matérias da estrutura sem nenhuma turma no semestre das turmas. Lista vazia de turmas não quer dizer nada: aí ninguém está sem. */
export function codigosSemTurma(g: Grade, por: Map<string, TurmaLida[]>): string[] {
  if (por.size === 0) return [];
  return [...g.itens.keys()].filter((c) => turmasDoComponente(por, c).length === 0);
}

/** O que o planejador precisa saber das turmas do próximo semestre. Guarda as respostas: os ritmos perguntam as mesmas coisas. */
export function turmasNoPlano(g: Grade, por: Map<string, TurmaLida[]>): { semTurma: string[]; cabe: (codigos: string[]) => boolean } {
  const memo = new Map<string, boolean>();
  return {
    semTurma: codigosSemTurma(g, por),
    cabe: (codigos) => {
      const k = [...codigos].sort().join();
      let r = memo.get(k);
      if (r === undefined) memo.set(k, (r = encaixe(por, codigos)?.cabe ?? true)); // passou do teto de passos: na dúvida, não proíbe
      return r;
    },
  };
}

export type Encaixe =
  | { cabe: true; turmas: Record<string, string> } // uma combinação sem choque: código → turma
  | { cabe: false; batem: [string, string] | null }; // o par que bate em todas as turmas, ou null se o problema é o conjunto

const PASSOS = 200_000; // a busca é pequena (até 10 matérias); o teto é só para nunca travar a tela

/**
 * Dá para pegar todas estas matérias no mesmo semestre? Busca com volta, das que têm menos turmas para as que têm mais.
 * Matéria sem turma é ignorada: quem fala dela é codigosSemTurma. Passando do teto, devolve null: não sei.
 */
export function encaixe(por: Map<string, TurmaLida[]>, codigos: string[]): Encaixe | null {
  const mats = codigos
    .map((code) => ({ code, opcoes: opcoesDeTurma(por, code) }))
    .filter((m) => m.opcoes.length > 0)
    .sort((a, b) => a.opcoes.length - b.opcoes.length || a.code.localeCompare(b.code));
  for (const [i, a] of mats.entries())
    for (const b of mats.slice(i + 1))
      if (a.opcoes.every((x) => b.opcoes.every((y) => choque(x.periodos, y.periodos).length > 0))) return { cabe: false, batem: [a.code, b.code] };
  const turmas: Record<string, string> = {};
  const usados: Periodo[][] = [];
  let passos = 0;
  const poe = (i: number): boolean => {
    if (i === mats.length) return true;
    for (const o of mats[i].opcoes) {
      if (++passos > PASSOS) return false;
      if (usados.some((u) => choque(u, o.periodos).length > 0)) continue;
      usados.push(o.periodos);
      turmas[mats[i].code] = o.turma;
      if (poe(i + 1)) return true;
      usados.pop();
      delete turmas[mats[i].code];
    }
    return false;
  };
  if (poe(0)) return { cabe: true, turmas };
  return passos > PASSOS ? null : { cabe: false, batem: null };
}
