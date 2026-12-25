// As matérias da party na tela de cada um: todas as turmas de cada uma, agrupadas por quem dá, com o horário, quem da
// galera deve estar lá e o que impede quem está olhando de pegar.
// Funções puras, sem React nem localStorage, para o `npm test` chamar direto (imports relativos com .ts).
import { docentesDe } from "./docentes.ts";
import { choque, type Periodo } from "./horario.ts";
import type { Ajustes } from "./party-ajustes.ts";
import { CHANCE_ALTA, type ChancesDe } from "./party-chances.ts";
import { opcoesDeTurma, porQueNao, type Contexto, type PerfilParty } from "./party.ts";
import { semAcento } from "./texto.ts";

export interface Provavel {
  apelido: string;
  p: number;
}
export interface TurmaVista {
  turma: string;
  periodos: Periodo[];
  quem: Provavel[]; // quem deve estar nesta turma
  cabe: boolean; // nos horários livres de quem está olhando
  bate: string | null; // a matéria que ela já escolheu neste horário
  escolhida: boolean;
}
export interface MateriaVista {
  code: string;
  name: string;
  ch: number;
  obrigatoria: boolean;
  quem: Provavel[];
  porque: string | null; // por que quem está olhando não pode pagar (texto de porQueNao), ou null
  professores: { ids: string[]; turmas: TurmaVista[] }[]; // todos os que dão a matéria; sem ids, o SIGAA não diz quem
}

/** Quem da party, fora eu, pode estar em cada matéria e em cada turma dela. */
export type Gente = Map<string, { quem: Provavel[]; turmas: Map<string, Provavel[]> }>;
export function genteDe(chances: ChancesDe[], meuApelido: string): Gente {
  const por: Gente = new Map();
  for (const { a, m } of chances) {
    if (a === meuApelido) continue;
    for (const [code, p, turmas] of m) {
      const x = por.get(code) ?? { quem: [], turmas: new Map<string, Provavel[]>() };
      x.quem.push({ apelido: a, p });
      for (const [t, pt] of turmas) x.turmas.set(t, [...(x.turmas.get(t) ?? []), { apelido: a, p: pt }]);
      por.set(code, x);
    }
  }
  return por;
}

const soma = (q: Provavel[]) => q.reduce((a, x) => a + x.p, 0);
const porChance = (a: Provavel, b: Provavel) => b.p - a.p || a.apelido.localeCompare(b.apelido, "pt-BR");
const itemDe = (ctx: Contexto, eu: PerfilParty, code: string) => ctx.grades.get(eu.estrutura)?.itens.get(code) ?? [...ctx.grades.values()].map((g) => g.itens.get(code)).find(Boolean);

/** O que impede a pessoa de pagar a matéria. Optativa que ela não marcou não conta: escolher a turma já resolve. */
function impede(ctx: Contexto, eu: PerfilParty, code: string): string | null {
  const nao = porQueNao(ctx, eu, code);
  return nao === "não marcou Quero" ? porQueNao(ctx, { ...eu, marcas: { ...eu.marcas, [code]: "quero" } }, code) : nao;
}

/**
 * Uma matéria com todas as turmas dela. Primeiro os professores com mais gente esperada, depois os que a pessoa marcou e
 * os de nota maior; no fim, as turmas em que o SIGAA ainda não diz quem dá.
 */
export function verMateria(ctx: Contexto, eu: PerfilParty, code: string, gente?: Gente): MateriaVista | null {
  const it = itemDe(ctx, eu, code);
  if (!it) return null;
  const x = gente?.get(code);
  const bloqueio: Periodo[] = [{ blocos: eu.bloqueios, inicio: "0000-00-00", fim: "9999-99-99" }];
  const aceitas = eu.ajustes?.aceitas ?? {};
  const outras = Object.entries(aceitas).flatMap(([c, t]) => {
    const o = c === code ? undefined : opcoesDeTurma(ctx.turmas, c).find((y) => y.turma === t);
    return o ? [{ nome: itemDe(ctx, eu, c)?.name ?? c, periodos: o.periodos }] : [];
  });
  const grupos = new Map<string, { ids: string[]; turmas: TurmaVista[] }>();
  for (const o of opcoesDeTurma(ctx.turmas, code)) {
    const ids = ctx.docentes ? docentesDe(ctx.docentes, code, o.turma) : [];
    const g = grupos.get(ids.join()) ?? { ids, turmas: [] };
    g.turmas.push({
      turma: o.turma,
      periodos: o.periodos,
      quem: [...(x?.turmas.get(o.turma) ?? [])].sort(porChance),
      cabe: choque(bloqueio, o.periodos).length === 0,
      bate: outras.find((y) => choque(y.periodos, o.periodos).length)?.nome ?? null,
      escolhida: aceitas[code] === o.turma,
    });
    grupos.set(ids.join(), g);
  }
  const gosta = new Set(eu.professores ?? []);
  const nota = (ids: string[]) => Math.max(0, ...ids.map((id) => ctx.docentes?.docentes[id]?.nota ?? 0));
  const ordem = (g: { ids: string[]; turmas: TurmaVista[] }) => [g.ids.length ? 1 : 0, g.turmas.reduce((a, t) => a + soma(t.quem), 0), g.ids.some((id) => gosta.has(id)) ? 1 : 0, nota(g.ids)];
  return {
    code,
    name: it.name,
    ch: it.ch,
    obrigatoria: !!ctx.grades.get(eu.estrutura)?.itens.get(code)?.obrigatoria,
    quem: [...(x?.quem ?? [])].sort(porChance),
    porque: impede(ctx, eu, code),
    professores: [...grupos.values()]
      .map((g) => ({ ...g, turmas: g.turmas.sort((a, b) => soma(b.quem) - soma(a.quem) || Number(b.cabe) - Number(a.cabe) || a.turma.localeCompare(b.turma)) }))
      .sort((a, b) => {
        const [u, v] = [ordem(a), ordem(b)];
        const i = u.findIndex((n, k) => n !== v[k]);
        return i < 0 ? 0 : v[i] - u[i];
      }),
  };
}

/**
 * As matérias em que alguém da party (fora eu) tem chance alta de estar. Primeiro as que eu também posso pagar; em cada
 * grupo, as com mais gente esperada.
 */
export function galera(ctx: Contexto, eu: PerfilParty, gente: Gente, alta = CHANCE_ALTA): MateriaVista[] {
  return [...gente]
    .filter(([, x]) => x.quem.some((q) => q.p >= alta))
    .flatMap(([code]) => verMateria(ctx, eu, code, gente) ?? [])
    .sort((a, b) => Number(a.porque !== null) - Number(b.porque !== null) || soma(b.quem) - soma(a.quem) || a.name.localeCompare(b.name, "pt-BR"));
}

/** As obrigatórias que a pessoa já pode pagar e têm turma, na ordem da estrutura. */
export function obrigatoriasAbertas(ctx: Contexto, eu: PerfilParty): string[] {
  const itens = [...(ctx.grades.get(eu.estrutura)?.itens.values() ?? [])].filter((i) => i.obrigatoria && porQueNao(ctx, eu, i.code) === null);
  return itens.sort((a, b) => (a.nivel ?? 0) - (b.nivel ?? 0) || a.name.localeCompare(b.name, "pt-BR")).map((i) => i.code);
}

/** As optativas que a pessoa marcou como Quero na Grade ou escolheu aqui, e pode pagar agora. */
export function optativasMinhas(ctx: Contexto, eu: PerfilParty): string[] {
  const itens = [...(ctx.grades.get(eu.estrutura)?.itens.values() ?? [])].filter((i) => !i.obrigatoria && (eu.marcas[i.code] === "quero" || eu.ajustes?.aceitas?.[i.code] !== undefined) && porQueNao(ctx, eu, i.code) === null);
  return itens.sort((a, b) => a.name.localeCompare(b.name, "pt-BR")).map((i) => i.code);
}

/**
 * Matérias da estrutura da pessoa, com turma, em que o nome, o código ou quem dá tem o texto. Vêm primeiro as que o nome
 * começa com ele e as que ela pode pagar.
 */
export function procurar(ctx: Contexto, eu: PerfilParty, texto: string, max = 20): string[] {
  const q = semAcento(texto.trim());
  if (q.length < 2) return [];
  const quem = (code: string) =>
    ctx.docentes ? [...new Set(opcoesDeTurma(ctx.turmas, code).flatMap((o) => docentesDe(ctx.docentes!, code, o.turma)))].map((id) => ctx.docentes!.docentes[id]?.nome ?? "") : [];
  const achadas: { code: string; nome: string; v: number }[] = [];
  for (const it of ctx.grades.get(eu.estrutura)?.itens.values() ?? []) {
    if (it.code.includes(".") || !opcoesDeTurma(ctx.turmas, it.code).length) continue;
    const nome = semAcento(it.name);
    const pelo = nome.startsWith(q) ? 2 : semAcento(`${it.code} ${it.name}`).includes(q) ? 1 : quem(it.code).some((n) => semAcento(n).includes(q)) ? 0 : -1;
    if (pelo >= 0) achadas.push({ code: it.code, nome, v: (impede(ctx, eu, it.code) === null ? 3 : 0) + pelo });
  }
  return achadas
    .sort((a, b) => b.v - a.v || a.nome.localeCompare(b.nome))
    .slice(0, max)
    .map((x) => x.code);
}

/** Os ajustes depois de a pessoa escolher uma turma na lista. Sem turma, tira a escolha. */
export function escolherTurma(a: Ajustes, code: string, turma: string | null): Ajustes {
  const { [code]: _antes, ...aceitas } = a.aceitas ?? {};
  if (turma === null) return { ...a, aceitas };
  return {
    ...a,
    aceitas: { ...aceitas, [code]: turma },
    // escolher desfaz o "não quero agora" da matéria e a recusa desta turma
    puladas: a.puladas?.filter((c) => c !== code),
    rejeitadas: a.rejeitadas?.filter((k) => k !== `${code}/${turma}`),
  };
}
