// As optativas que o site sugere a cada pessoa na party, para completar a semana depois das obrigatórias.
// Roda no navegador de cada um: as notas dela pesam aqui e não saem dele. Para o host vão só os códigos, em ordem
// (Ajustes.sugeridas), e o motor decide quantos cabem (party.ts).
// Funções puras, sem React nem localStorage, para o `npm test` chamar direto (imports relativos com .ts).
//
// Entra só a que a pessoa já pode pagar, com turma que serve nos horários e limites dela, e que não repete o que ela já
// pagou, quer ou ainda deve. Os pontos são os das sugestões do plano (grade.ts: continuar o que ela já escolheu, mesma
// área, obrigatória na ênfase, libera outras), e mais:
//   professor   até 1 pela nota de quem dá, e +3 se for um que ela marcou com estrela
//   amigo       +3 por amigo da party que deve pagar a mesma matéria, até 2
import { docentesDe, PESO_DOCENTE } from "./docentes.ts";
import { escolherOptativas, ocupadosDe, type ContextoSugestao } from "./grade.ts";
import { CHANCE_ALTA, type ChancesDe } from "./party-chances.ts";
import { feitasDe, turmasQueServem, type Contexto, type PerfilParty } from "./party.ts";

export const N_SUGERIDAS = 12;
const ESTRELA = 3;
const AMIGO = 3;
const MAX_AMIGOS = 2;

export interface Sugestao {
  code: string;
  porque: string[]; // do que mais pesou para o que menos
  amigos: string[]; // quem da party deve pagar a mesma
}

/** "Ana", "Ana e Bia", "Ana, Bia e mais 2" */
export const juntarNomes = (n: string[], max = 3): string =>
  n.length > max ? `${n.slice(0, max - 1).join(", ")} e mais ${n.length - max + 1}` : n.length > 1 ? `${n.slice(0, -1).join(", ")} e ${n[n.length - 1]}` : (n[0] ?? "");

/** As optativas que combinam com a pessoa no próximo semestre, da melhor para a pior, com o motivo. */
export function sugerirOptativas(ctx: Contexto, p: PerfilParty, sabe: ContextoSugestao, chances: ChancesDe[] = [], n = N_SUGERIDAS): Sugestao[] {
  const g = ctx.grades.get(p.estrutura);
  if (!g || p.ajustes?.soMinhas) return [];
  const feitas = feitasDe(p);
  const aceitas = Object.keys(p.ajustes?.aceitas ?? {});
  const quero = [...Object.keys(p.marcas).filter((c) => p.marcas[c] === "quero"), ...aceitas];
  const obrigatorias = [...g.itens.values()].filter((i) => i.obrigatoria).map((i) => i.code);
  const ocupados = ocupadosDe(g, [...Object.keys(p.marcas), ...aceitas, ...obrigatorias]);
  const fora = new Set([...(p.ajustes?.puladas ?? []), ...(p.vetos ?? [])]);
  const gosta = new Set(p.professores ?? []);
  const amigos = new Map<string, string[]>();
  for (const { a, m } of chances) if (a !== p.apelido) for (const [code, q] of m) if (q >= CHANCE_ALTA) amigos.set(code, [...(amigos.get(code) ?? []), a]);
  const b = ctx.docentes;
  const lista = escolherOptativas(g, { feitas: [...feitas], quero }, sabe, { antes: feitas, ocupados }, n, (it) => {
    if (fora.has(it.code)) return null;
    const { opcoes } = turmasQueServem(ctx, p, it.code);
    if (!opcoes.length) return null;
    const quem = amigos.get(it.code) ?? [];
    const melhor = opcoes.reduce((x, o) => ((o.bonus ?? 0) > (x.bonus ?? 0) ? o : x));
    const estrela = b && docentesDe(b, it.code, melhor.turma).find((id) => gosta.has(id));
    const nota = (melhor.bonus ?? 0) - (estrela ? PESO_DOCENTE.preferido : 0);
    return {
      pontos: AMIGO * Math.min(MAX_AMIGOS, quem.length) + (estrela ? ESTRELA : 0) + nota / PESO_DOCENTE.avaliacao,
      porque: estrela ? [`com ${b.docentes[estrela].nome}, que você marcou`] : [],
    };
  });
  return lista.map(({ code, porque }) => ({ code, porque, amigos: amigos.get(code) ?? [] }));
}
