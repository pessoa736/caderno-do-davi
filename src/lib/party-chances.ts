// Onde a galera deve estar: a chance de cada pessoa da party pagar cada matéria no próximo semestre, e em qual turma.
// Quem calcula é o host, que tem os perfis; pela rede vão só as chances (EstadoPub.chances, em party-jogo.ts).
// Funções puras, sem React nem localStorage, para o `npm test` chamar direto (imports relativos com .ts).
//
// Medido em matrículas reais de alunos do C&T (scripts/grade/ajustar-chances.py gera src/content/grade/chances.ts):
//   obrigatória   regressão com o que a party sabe da pessoa: quanto das obrigatórias já foi, se a matéria está à frente
//                 da mais atrasada, se as que ela pode pagar cabem no teto de horas e se esta acabou de ser liberada por
//                 uma que ela está pagando agora
//   qual turma    cada ponto a mais na nota do professor multiplica os pedidos de matrícula por 2,5
// Regra do jogo, sem medida por trás: Quero vale 85%; turma aceita nas perguntas, 95% e só nela; professor com estrela
// multiplica a turma por 7.
// Com isso o motor sorteia 300 semestres possíveis da pessoa, sem choque, dentro dos horários, do teto e dos limites
// dela, e conta em quantos cada matéria e cada turma aparecem. Mesmo perfil, mesmo sorteio: o número não fica pulando.
import { docentesDe, notaPuxada } from "./docentes.ts";
import { choque, type Periodo } from "./horario.ts";
import { estoura, temLimite } from "./party-ajustes.ts";
import { candidatas, feitasDe, opcoesDeTurma, porQueNao, type Contexto, type PerfilParty } from "./party.ts";
import { satisfaz } from "./grade.ts";

export interface ModeloChances {
  base: number;
  frente1: number; // a matéria está um semestre à frente da obrigatória mais atrasada
  frente2: number; // dois ou mais
  feito: number; // parte das obrigatórias que já foi, de 0 a 1
  folga: number; // ln(teto de horas ÷ horas das obrigatórias que a pessoa já pode pagar), até `satura`
  recente: number; // acabou de ser liberada
  satura: number;
  mediaRecente: number; // para quem não marcou nada como Pagando: não dá para saber o que acabou de liberar
  calouro: number; // no 1º semestre a matrícula vem pronta, com as do nível 1
  nota: number; // por ponto na nota do professor, em log
}

const QUERO = 0.85;
const ACEITA = 0.95;
const ESTRELA = Math.log(7);
const SORTEIOS = 300;
const TETO_VISTO = 480; // ninguém nos dados cursou mais do que isso com alguma frequência
export const CHANCE_MINIMA = 10; // abaixo disso não vai para a rede
export const CHANCE_ALTA = 50;

/** Uma matéria: o código, a chance de 0 a 100 e, em cada turma, a chance de a pessoa estar nela. */
export type ChanceMateria = [code: string, p: number, turmas: [turma: string, p: number][]];
export interface ChancesDe {
  a: string; // apelido
  m: ChanceMateria[];
}

/** Chance de cada obrigatória que a pessoa já pode pagar, antes de ver os horários dela. */
export function chancesObrigatorias(ctx: Contexto, m: ModeloChances, p: PerfilParty): Map<string, number> {
  const g = ctx.grades.get(p.estrutura);
  if (!g) return new Map();
  const feitas = feitasDe(p);
  const obr = [...g.itens.values()].filter((i) => i.obrigatoria);
  const falta = obr.filter((i) => !feitas.has(i.code));
  const pode = falta.filter((i) => porQueNao(ctx, p, i.code) === null);
  if (feitas.size === 0) return new Map(pode.map((i) => [i.code, i.nivel === 1 ? m.calouro : 0]));
  const atrasada = Math.min(...falta.map((i) => i.nivel ?? 1));
  const horas = pode.reduce((a, i) => a + i.ch, 0);
  const folga = Math.min(m.satura, Math.log(Math.min(TETO_VISTO, Math.max(60, p.chMax)) / Math.max(30, horas)));
  const pagas = new Set(Object.entries(p.marcas).filter(([, v]) => v === "feita").map(([c]) => c));
  const pagando = pagas.size < feitas.size;
  return new Map(
    pode.map((i) => {
      const frente = (i.nivel ?? 1) - atrasada;
      const recente = !pagando ? m.mediaRecente : satisfaz(i.pre, (c) => pagas.has(c)) ? 0 : 1;
      const z = m.base + (frente === 1 ? m.frente1 : frente > 1 ? m.frente2 : 0) + (m.feito * (obr.length - falta.length)) / obr.length + m.folga * folga + m.recente * recente;
      return [i.code, 1 / (1 + Math.exp(-z))];
    }),
  );
}

/** Sorteio com semente (mulberry32): o mesmo texto dá sempre a mesma sequência. */
function sorteador(texto: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** As matérias que a pessoa tem mais chance de pagar, da maior chance para a menor. */
export function chancesDe(ctx: Contexto, m: ModeloChances, p: PerfilParty, sorteios = SORTEIOS): ChanceMateria[] {
  const obr = chancesObrigatorias(ctx, m, p);
  const gosta = new Set(p.professores ?? []);
  const b = ctx.docentes;
  let total = 0;
  const cs = candidatas(ctx, p).lista.map((c) => {
    const aceita = c.opcoes.filter((o) => o.turma === p.ajustes?.aceitas?.[c.code]);
    const opcoes = (aceita.length ? aceita : c.opcoes).map((o) => {
      const ids = b ? docentesDe(b, c.code, o.turma) : [];
      const nota = ids.length ? ids.reduce((a, id) => a + notaPuxada(b!.docentes[id], b!.media), 0) / ids.length - b!.media : 0;
      return { ...o, n: total++, peso: Math.exp(m.nota * nota + (ids.some((id) => gosta.has(id)) ? ESTRELA : 0)), vezes: 0 };
    });
    return { code: c.code, ch: c.ch, co: c.co, opcoes, p: aceita.length ? ACEITA : c.motivo === "quero" ? QUERO : (obr.get(c.code) ?? 0) };
  });
  type Op = (typeof cs)[number]["opcoes"][number];
  // choque entre cada par de turmas, calculado uma vez só
  const par = new Int8Array(total * total);
  const batem = (x: Op, y: Op) => (par[x.n * total + y.n] ||= choque(x.periodos, y.periodos).length ? 2 : 1) === 2;
  const sorte = sorteador(JSON.stringify([p.estrutura, p.marcas, p.bloqueios, p.chMax, p.contarCursando, p.professores, p.ajustes]));
  const limitado = temLimite(p.ajustes);
  for (let k = 0; k < sorteios; k++) {
    // quem entra neste semestre, e em que ordem escolhe horário: a mais provável costuma escolher primeiro
    const vez = cs
      .map((c) => ({ c, t: sorte() < c.p ? (-Math.log(1 - sorte()) * (1 - c.p)) / c.p : -1 }))
      .filter((x) => x.t >= 0)
      .sort((x, y) => x.t - y.t);
    const sel: { c: (typeof cs)[number]; o: Op }[] = [];
    let ch = 0;
    for (const { c } of vez) {
      if (ch + c.ch > p.chMax) continue;
      let livres = c.opcoes.filter((o) => sel.every((s) => !batem(s.o, o)));
      while (livres.length) {
        let r = sorte() * livres.reduce((a, o) => a + o.peso, 0);
        const o = livres.find((x) => (r -= x.peso) < 0) ?? livres[livres.length - 1];
        if (!limitado || !estoura(p.ajustes, [...sel.map((s) => s.o), o])) {
          sel.push({ c, o });
          ch += c.ch;
          break;
        }
        livres = livres.filter((x) => x !== o);
      }
    }
    const tem = new Set(sel.map((s) => s.c.code));
    for (const { c, o } of sel) if (c.co.every((x) => tem.has(x))) o.vezes++;
  }
  const pct = (v: number) => Math.round((100 * v) / sorteios);
  return cs
    .map((c): ChanceMateria => [
      c.code,
      pct(c.opcoes.reduce((a, o) => a + o.vezes, 0)),
      c.opcoes.filter((o) => pct(o.vezes) >= 3).sort((x, y) => y.vezes - x.vezes || x.turma.localeCompare(y.turma)).map((o) => [o.turma, pct(o.vezes)]),
    ])
    .filter((x) => x[1] >= CHANCE_MINIMA)
    .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
}

// ---------------------------------------------------------------- a lista na tela de cada um

export interface Provavel {
  apelido: string;
  p: number;
}
export interface TurmaGalera {
  turma: string;
  periodos: Periodo[];
  quem: Provavel[]; // quem deve estar nesta turma
  cabe: boolean; // nos horários livres de quem está olhando
}
export interface MateriaGalera {
  code: string;
  name: string;
  ch: number;
  quem: Provavel[];
  porque: string | null; // por que quem está olhando não pode pagar (texto de porQueNao), ou null
  quero: boolean; // ela pode, mas é optativa que não está marcada como Quero
  professores: { ids: string[]; turmas: TurmaGalera[] }[]; // quem dá a matéria, com as turmas de cada um
}

const soma = (q: Provavel[]) => q.reduce((a, x) => a + x.p, 0);
const porChance = (a: Provavel, b: Provavel) => b.p - a.p || a.apelido.localeCompare(b.apelido, "pt-BR");

/**
 * As matérias em que alguém da party (fora eu) tem chance alta de estar, com quem dá cada uma e quando. Primeiro as que
 * eu também posso pagar; em cada grupo, as com mais gente esperada.
 */
export function galera(ctx: Contexto, eu: PerfilParty, meuApelido: string, chances: ChancesDe[], alta = CHANCE_ALTA): MateriaGalera[] {
  const por = new Map<string, { quem: Provavel[]; turmas: Map<string, Provavel[]> }>();
  for (const { a, m } of chances) {
    if (a === meuApelido) continue;
    for (const [code, p, turmas] of m) {
      const x = por.get(code) ?? { quem: [], turmas: new Map<string, Provavel[]>() };
      x.quem.push({ apelido: a, p });
      for (const [t, pt] of turmas) x.turmas.set(t, [...(x.turmas.get(t) ?? []), { apelido: a, p: pt }]);
      por.set(code, x);
    }
  }
  const nome = (code: string) => [eu.estrutura, ...ctx.grades.keys()].map((e) => ctx.grades.get(e)?.itens.get(code)).find(Boolean);
  const bloqueio: Periodo[] = [{ blocos: eu.bloqueios, inicio: "0000-00-00", fim: "9999-99-99" }];
  const out: MateriaGalera[] = [];
  for (const [code, x] of por) {
    const it = nome(code);
    if (!it || !x.quem.some((q) => q.p >= alta)) continue;
    const grupos = new Map<string, { ids: string[]; turmas: TurmaGalera[] }>();
    for (const o of opcoesDeTurma(ctx.turmas, code)) {
      const ids = ctx.docentes ? docentesDe(ctx.docentes, code, o.turma) : [];
      const g = grupos.get(ids.join()) ?? { ids, turmas: [] };
      g.turmas.push({ turma: o.turma, periodos: o.periodos, quem: (x.turmas.get(o.turma) ?? []).sort(porChance), cabe: choque(bloqueio, o.periodos).length === 0 });
      grupos.set(ids.join(), g);
    }
    // "não marcou Quero" esconde o resto: pergunta de novo como se tivesse marcado, para não prometer o que falta requisito
    let porque = porQueNao(ctx, eu, code);
    const quero = porque === "não marcou Quero";
    if (quero) porque = porQueNao(ctx, { ...eu, marcas: { ...eu.marcas, [code]: "quero" } }, code);
    const nota = (ids: string[]) => Math.max(0, ...ids.map((id) => ctx.docentes?.docentes[id]?.nota ?? 0));
    const gente = (g: { turmas: TurmaGalera[] }) => g.turmas.reduce((a, t) => a + soma(t.quem), 0);
    out.push({
      code,
      name: it.name,
      ch: it.ch,
      quem: x.quem.sort(porChance),
      porque,
      quero: quero && porque === null,
      professores: [...grupos.values()]
        .map((g) => ({ ...g, turmas: g.turmas.sort((a, b) => soma(b.quem) - soma(a.quem) || Number(b.cabe) - Number(a.cabe) || a.turma.localeCompare(b.turma)) }))
        .sort((a, b) => gente(b) - gente(a) || nota(b.ids) - nota(a.ids)),
    });
  }
  return out.sort((a, b) => Number(a.porque !== null) - Number(b.porque !== null) || soma(b.quem) - soma(a.quem) || a.name.localeCompare(b.name, "pt-BR"));
}
