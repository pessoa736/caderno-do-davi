// As perguntas da fase 1 da party. Cada uma nasce da grade que o motor montaria agora, só para a pessoa: "Cálculo II na
// turma 04, com Fulano, segunda e quarta à noite: serve?". A resposta muda os ajustes, o motor monta de novo e a próxima
// pergunta já é sobre a grade nova; por isso são poucas, e nenhuma é sobre turma que não ia entrar.
// Roda no navegador de cada um. Funções puras, para o `npm test` chamar direto (imports relativos com .ts).
import { docentesDe } from "./docentes.ts";
import type { Periodo } from "./horario.ts";
import type { Ajustes } from "./party-ajustes.ts";
import { candidatas, montarSozinho, opcoesDeTurma, porQueFicouFora, porQueNao, type Contexto, type Motivo, type Opcao, type PerfilParty } from "./party.ts";

export type Resposta = "quero" | "professor" | "horario" | "depois";
export const MAX_PERGUNTAS = 12;

export interface Pergunta {
  code: string;
  name: string;
  turma: string;
  ch: number;
  periodos: Periodo[];
  docentes: string[];
  motivo: Motivo; // "sugerida" = optativa que o site pôs; "não quero" traz outra
  /** turmas que cabem com outro professor, e em outro horário: sem nenhuma, o botão não aparece */
  outroProfessor: string[];
  outroHorario: string[];
}

const horario = (ps: Periodo[]) => JSON.stringify(ps.map((p) => [[...p.blocos].sort(), p.inicio, p.fim]));

/** A grade que o motor montaria agora só para esta pessoa, e a próxima pergunta (null = nada mais a perguntar). */
export function proximaPergunta(ctx: Contexto, p: PerfilParty): { previa: Opcao | null; pergunta: Pergunta | null } {
  const previa = montarSozinho(ctx, p);
  if (!previa) return { previa, pergunta: null };
  const aceitas = p.ajustes?.aceitas ?? {};
  const cs = candidatas(ctx, p);
  const porCode = new Map([...cs.lista, ...cs.sugeridas].map((c) => [c.code, c]));
  const prof = (code: string, turma: string) => (ctx.docentes ? docentesDe(ctx.docentes, code, turma) : []);
  const abertas = previa.escolhas
    .filter((e) => aceitas[e.code] !== e.turma)
    .map((e): Pergunta => {
      const outras = (porCode.get(e.code)?.opcoes ?? []).filter((o) => o.turma !== e.turma);
      const docentes = prof(e.code, e.turma);
      return {
        code: e.code,
        name: e.name,
        turma: e.turma,
        ch: e.ch,
        periodos: e.periodos,
        docentes,
        motivo: e.motivo,
        outroProfessor: docentes.length ? outras.filter((o) => !prof(e.code, o.turma).some((d) => docentes.includes(d))).map((o) => o.turma) : [],
        outroHorario: outras.filter((o) => horario(o.periodos) !== horario(e.periodos)).map((o) => o.turma),
      };
    });
  // primeiro onde a resposta muda mais a agenda: matéria com escolha de turma, depois as optativas que o site sugeriu, e
  // no fim as de turma única; em cada grupo, o motor já as traz por importância
  const vez = (q: Pergunta) => (q.motivo === "sugerida" ? 1 : q.outroProfessor.length || q.outroHorario.length ? 0 : 2);
  abertas.sort((a, b) => vez(a) - vez(b));
  return { previa, pergunta: abertas[0] ?? null };
}

/** Os ajustes depois da resposta. */
export function responder(ctx: Contexto, p: PerfilParty, q: Pergunta, r: Resposta): Ajustes {
  const a: Ajustes = { ...p.ajustes };
  if (r === "quero") return { ...a, aceitas: { ...a.aceitas, [q.code]: q.turma } };
  if (r === "depois") return { ...a, puladas: [...new Set([...(a.puladas ?? []), q.code])] };
  // "outro professor" recusa as turmas dele nesta matéria; "outro horário", as que têm o mesmo horário
  const cs = candidatas(ctx, p);
  const opcoes = [...cs.lista, ...cs.sugeridas].find((c) => c.code === q.code)?.opcoes ?? [];
  const ficam = new Set(r === "professor" ? q.outroProfessor : q.outroHorario);
  const fora = opcoes.filter((o) => !ficam.has(o.turma)).map((o) => `${q.code}/${o.turma}`);
  return { ...a, rejeitadas: [...new Set([...(a.rejeitadas ?? []), ...fora])] };
}

/** As turmas que a pessoa escolheu e não entraram na agenda, com o motivo. */
export function escolhidasDeFora(ctx: Contexto, p: PerfilParty, previa: Opcao | null): { code: string; name: string; turma: string; porque: string }[] {
  return Object.entries(p.ajustes?.aceitas ?? {}).flatMap(([code, turma]) => {
    const o = opcoesDeTurma(ctx.turmas, code).find((x) => x.turma === turma);
    if (!o || previa?.escolhas.some((e) => e.code === code && e.turma === turma)) return [];
    const name = ctx.grades.get(p.estrutura)?.itens.get(code)?.name ?? code;
    return [{ code, name, turma, porque: porQueNao(ctx, p, code) ?? porQueFicouFora(ctx, p, previa, { code, turma, periodos: o.periodos }) }];
  });
}

/** Quantas perguntas já foram respondidas (matérias decididas). */
export const respondidas = (a: Ajustes | undefined): number => Object.keys(a?.aceitas ?? {}).length + (a?.puladas?.length ?? 0) + new Set((a?.rejeitadas ?? []).map((x) => x.split("/")[0])).size;

/** Tira as respostas e deixa os limites e o estilo. */
export function semRespostas(a: Ajustes): Ajustes {
  const { aceitas: _a, rejeitadas: _r, puladas: _p, ...resto } = a;
  return resto;
}
