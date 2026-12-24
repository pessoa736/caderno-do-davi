// Professores das turmas: quem dá cada uma, a nota que os alunos dão no SIGAA e os que a pessoa marcou que gosta.
// Funções puras, sem React nem localStorage, para o `npm test` chamar direto (imports relativos com .ts).
import type { Docente } from "../content/grade/tipos.ts";

export interface BaseDocentes {
  docentes: Record<string, Docente>;
  porTurma: Record<string, string[]>; // "código/turma" → ids
  media: number; // mediana das notas: o ponto neutro
}

/** Pontos que o professor dá à turma na hora de sugerir. Um amigo na mesma turma vale 6 (src/lib/party.ts). */
export const PESO_DOCENTE = { preferido: 6, avaliacao: 5 };

export const ID_DOCENTE = /^[a-z][a-z'-]{2,79}$/;
export const MAX_PREFERIDOS = 60;

/** Lista de preferidos vinda de fora (arquivo, rede): só ids no formato certo, sem repetir, até o limite. */
export const limparPreferidos = (v: unknown): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && ID_DOCENTE.test(x)))].slice(0, MAX_PREFERIDOS) : [];

/**
 * Ids dos professores de uma turma. Matéria em partes tem a turma escrita como "01+02", uma por parte, na ordem dos
 * códigos das partes (DCA3301.0 e DCA3301.1), que é como party.ts monta a combinação.
 */
export function docentesDe(b: BaseDocentes, code: string, turma: string): string[] {
  const direta = b.porTurma[`${code}/${turma}`];
  if (direta) return direta;
  if (!turma.includes("+")) return [];
  return [...new Set(turma.split("+").flatMap((t, i) => b.porTurma[`${code}.${i}/${t}`] ?? []))];
}

// Quase todas as notas ficam entre 7,5 e 9,6: é nessa faixa que os pontos variam. A nota de quem tem poucas avaliações é
// puxada para a mediana, como se tivesse mais 30 avaliações medianas, para 20 alunos não valerem o mesmo que 900.
const PISO = 7.5;
const TETO = 9.6;
const LASTRO = 30;
const naFaixa = (nota: number) => (PESO_DOCENTE.avaliacao * (Math.min(TETO, Math.max(PISO, nota)) - PISO)) / (TETO - PISO);

/** A nota do professor já puxada para a mediana. Sem nota, a mediana: professor novo não perde nem ganha. */
export const notaPuxada = (d: Docente | undefined, media: number): number => (!d || d.nota === undefined || !d.n ? media : (d.nota * d.n + media * LASTRO) / (d.n + LASTRO));

/** Pontos da avaliação dos alunos, de 0 a 5. */
export const pontosAvaliacao = (d: Docente | undefined, media: number): number => naFaixa(notaPuxada(d, media));

/** Pontos dos professores de uma turma: a média das avaliações, mais 6 se a pessoa gosta de algum deles. */
export function pontosTurma(b: BaseDocentes, ids: string[], preferidos: ReadonlySet<string>): number {
  const aval = ids.length ? ids.reduce((a, id) => a + pontosAvaliacao(b.docentes[id], b.media), 0) / ids.length : pontosAvaliacao(undefined, b.media);
  return aval + (ids.some((id) => preferidos.has(id)) ? PESO_DOCENTE.preferido : 0);
}

export type MotivoSugestao = "preferido" | "avaliacao";

/**
 * Entre as turmas de um mesmo componente, as sugeridas pelo professor, com o motivo. Vazio quando não há o que
 * escolher: uma turma só, todas iguais, ou nenhuma com nota nem preferido.
 */
export function turmasSugeridas(b: BaseDocentes, turmas: { code: string; turma: string }[], preferidos: ReadonlySet<string>): Map<string, MotivoSugestao> {
  const out = new Map<string, MotivoSugestao>();
  const lidas = turmas.map((t) => {
    const ids = docentesDe(b, t.code, t.turma);
    return { chave: `${t.code}/${t.turma}`, ids, pts: pontosTurma(b, ids, preferidos) };
  });
  const max = Math.max(...lidas.map((l) => l.pts));
  if (!lidas.some((l) => l.pts < max - 1e-9)) return out;
  for (const l of lidas) {
    if (l.pts < max - 1e-9) continue;
    if (l.ids.some((id) => preferidos.has(id))) out.set(l.chave, "preferido");
    else if (l.ids.some((id) => b.docentes[id]?.nota !== undefined)) out.set(l.chave, "avaliacao");
  }
  return out;
}

export const notaTexto = (nota: number) => nota.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
