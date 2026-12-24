// Party da grade: várias pessoas, cada uma com o que já pagou, o que quer e os horários em que não pode, e as turmas
// do próximo semestre. O motor monta, para cada pessoa, até 3 grades sem choque de horário e dentro do teto de horas,
// e prefere turmas que sirvam a mais gente do grupo.
// Funções puras, sem React nem localStorage, para o `npm test` chamar direto (imports relativos com .ts).
//
// Como pontua (o maior ganha):
//   obrigatória    10 + 3 × altura (quantos semestres a cadeia de pré-requisitos que começa nela ainda pede)
//   optativa Quero  8
//   junto           +6 por amigo que pegou a mesma turma da mesma matéria
//   dia livre       +3 por dia de segunda a sexta sem aula
//   professor       0 a 5 pela nota que os alunos dão no SIGAA, e +6 se a pessoa marcou que gosta (docentes.ts)
//   turma aceita    +40 na turma que a pessoa quis nas perguntas; turma recusada e matéria deixada para depois não entram
//   estilo          menos dias: dia livre vale 8; dias leves: dia livre vale 0 e cada aula além de 4 no dia tira 1,5;
//                   sem buraco: cada aula vaga no meio do dia tira 1,5 (party-ajustes.ts)
//   pacto           +1000 e só a turma combinada (a pessoa topou na votação do jogo); veto tira a matéria
// Cada pessoa é otimizada com as escolhas das outras fixas, uma de cada vez, em rodadas, até ninguém mudar (no máximo
// 8 rodadas). A ordem em que os perfis chegam não muda o resultado: eles são ordenados pelo apelido antes.
import type { EstruturaId } from "../content/grade/tipos.ts";
import { docentesDe, pontosTurma, type BaseDocentes } from "./docentes.ts";
import { exprTexto, montarGrade, oQueFalta, precisa, satisfaz, type Grade } from "./grade.ts";
import { estoura, pesoDiaLivre, pontosEstilo, temLimite, type Ajustes } from "./party-ajustes.ts";
import { choque, DIAS, ordemBloco, turmasDoComponente, type Bloco, type Periodo, type TurmaLida } from "./horario.ts";

export type MarcaParty = "feita" | "cursando" | "quero";

export interface PerfilParty {
  apelido: string;
  estrutura: EstruturaId;
  marcas: Record<string, MarcaParty>;
  bloqueios: Bloco[]; // aulas em que a pessoa não pode ("3M1" = terça, 1ª aula da manhã)
  chMax: number; // teto de horas no semestre
  contarCursando?: boolean; // o que está pagando agora conta como pago no próximo semestre (padrão: sim)
  fixas?: Record<string, string>; // pactos fechados no jogo: code → turma que a pessoa topou pagar
  professores?: string[]; // ids dos professores de que a pessoa gosta
  ajustes?: Ajustes; // limites por dia e semana, estilo e respostas às perguntas
  vetos?: string[]; // matérias que a pessoa preferiu não pagar agora (votou Passo)
}

export interface Escolha {
  code: string;
  name: string;
  turma: string; // "01", "02A"… ou "01+01" quando a matéria tem teoria e prática em turmas separadas
  periodos: Periodo[];
  ch: number;
  motivo: "obrigatoria" | "quero";
  juntos: string[]; // apelidos de quem pegou a mesma turma
}

export interface Opcao {
  escolhas: Escolha[];
  ch: number;
  pontos: number;
  diasLivres: string[]; // "sexta"…
}

export interface ResultadoPessoa {
  apelido: string;
  opcoes: Opcao[]; // até 3, a primeira é a que entra no "juntos"
  candidatas: number; // matérias que ela podia pagar e têm turma
  avisos: string[];
}

export interface TurmaJunta {
  code: string;
  name: string;
  turma: string;
  periodos: Periodo[];
  quem: string[];
  fora: { apelido: string; porque: string }[]; // do grupo, quem precisa ou quer a matéria e não está nessa turma
}

export interface ResultadoParty {
  pessoas: ResultadoPessoa[];
  juntas: TurmaJunta[]; // turmas com 2 ou mais pessoas, das que servem a mais gente para as que servem a menos
  rodadas: number;
}

const PESO = { obrigatoria: 10, altura: 3, quero: 8, junto: 6, aceita: 40, pacto: 1000 };
const DIAS_UTEIS = ["2", "3", "4", "5", "6"];
const MAX_NOS = 60_000; // por busca; passou disso, fica a melhor achada até ali

/** Uma opção de turma para uma matéria: a turma, ou a combinação teoria + prática. */
interface OpcaoTurma {
  turma: string;
  periodos: Periodo[];
  bonus?: number; // pontos do professor, para esta pessoa
}

interface Candidata {
  code: string;
  name: string;
  ch: number;
  motivo: "obrigatoria" | "quero";
  base: number;
  opcoes: OpcaoTurma[];
  co: string[]; // correquisitos que ainda faltam: precisam vir junto
}

const nomeDia = (b: Bloco) => DIAS[b[0]];

/** Opções de turma de um componente: as turmas dele, ou cada par teoria × prática quando ele vem em partes. */
export function opcoesDeTurma(por: Map<string, TurmaLida[]>, code: string): OpcaoTurma[] {
  const ts = turmasDoComponente(por, code);
  const partes = [...new Set(ts.map((t) => t.code))];
  if (partes.length <= 1) return ts.map((t) => ({ turma: t.turma, periodos: t.periodos }));
  // em partes: uma turma de cada parte, sem choque entre elas
  let combos: OpcaoTurma[] = [{ turma: "", periodos: [] }];
  for (const p of partes) {
    const daParte = ts.filter((t) => t.code === p);
    combos = combos.flatMap((c) =>
      daParte.filter((t) => choque(c.periodos, t.periodos).length === 0).map((t) => ({ turma: c.turma ? `${c.turma}+${t.turma}` : t.turma, periodos: [...c.periodos, ...t.periodos] })),
    );
  }
  return combos;
}

/** O que a pessoa conta como pago: Paguei, e Pagando se ela contar o que está cursando. */
export function feitasDe(p: PerfilParty): Set<string> {
  const contar = p.contarCursando ?? true;
  return new Set(Object.entries(p.marcas).filter(([, m]) => m === "feita" || (contar && m === "cursando")).map(([c]) => c));
}

/** Altura de cada matéria que falta: quantos semestres, contando o dela, a cadeia de pré-requisitos ainda pede. */
function alturas(g: Grade, feitas: Set<string>, quero: string[]): Map<string, number> {
  const { alvo } = oQueFalta(g, { feitas: [...feitas], quero });
  const dependentes = new Map<string, string[]>();
  for (const c of alvo.keys()) {
    const it = g.itens.get(c);
    const r = it ? precisa(it.pre, (x) => feitas.has(x), (x) => alvo.has(x)) : null;
    for (const d of r ?? []) dependentes.set(d, [...(dependentes.get(d) ?? []), c]);
  }
  const memo = new Map<string, number>();
  const h = (c: string, pilha: Set<string>): number => {
    if (memo.has(c)) return memo.get(c)!;
    if (pilha.has(c)) return 1;
    pilha.add(c);
    const v = 1 + Math.max(0, ...(dependentes.get(c) ?? []).map((f) => h(f, pilha)));
    pilha.delete(c);
    memo.set(c, v);
    return v;
  };
  for (const c of alvo.keys()) h(c, new Set());
  return memo;
}

export interface Contexto {
  grades: Map<EstruturaId, Grade>;
  turmas: Map<string, TurmaLida[]>;
  docentes?: BaseDocentes; // sem ela, o professor não pesa
}

export function montarContexto(estruturas: Record<string, Parameters<typeof montarGrade>[0]>, comps: Parameters<typeof montarGrade>[1], turmas: Map<string, TurmaLida[]>, docentes?: BaseDocentes): Contexto {
  const grades = new Map<EstruturaId, Grade>();
  for (const e of Object.values(estruturas)) grades.set(e.id, montarGrade(e, comps));
  return { grades, turmas, ...(docentes ? { docentes } : {}) };
}

/** Por que a pessoa não pode pagar `code` no próximo semestre, ou null se pode (e tem turma). */
export function porQueNao(ctx: Contexto, p: PerfilParty, code: string): string | null {
  const g = ctx.grades.get(p.estrutura)!;
  const it = g.itens.get(code);
  const feitas = feitasDe(p);
  if (feitas.has(code)) return p.marcas[code] === "cursando" ? "está pagando agora" : "já pagou";
  if (!it) return "não é da estrutura dela";
  if (!it.obrigatoria && p.marcas[code] !== "quero") return "não marcou Quero";
  if (!satisfaz(it.pre, (c) => feitas.has(c))) {
    const falta = precisa(it.pre, (c) => feitas.has(c), (c) => g.itens.has(c));
    const nomes = falta ? [...falta].map((c) => g.itens.get(c)?.name ?? c) : null;
    return nomes?.length ? `falta ${nomes.join(" e ")}` : `falta ${exprTexto(it.pre)}`;
  }
  if (opcoesDeTurma(ctx.turmas, code).length === 0) return "sem turma no semestre";
  return null;
}

/** As matérias que a pessoa pode pagar no próximo semestre e têm turma, com as turmas que não batem nos bloqueios. */
export function candidatas(ctx: Contexto, p: PerfilParty): { lista: Candidata[]; avisos: string[] } {
  const g = ctx.grades.get(p.estrutura);
  if (!g) return { lista: [], avisos: [`estrutura desconhecida: ${p.estrutura}`] };
  const feitas = feitasDe(p);
  const quero = Object.entries(p.marcas).filter(([, m]) => m === "quero").map(([c]) => c);
  const alt = alturas(g, feitas, quero);
  const bloq: Periodo[] = p.bloqueios.length ? [{ blocos: p.bloqueios, inicio: "0000-00-00", fim: "9999-99-99" }] : [];
  const lista: Candidata[] = [];
  const avisos: string[] = [];
  const vetos = new Set([...(p.vetos ?? []), ...(p.ajustes?.puladas ?? [])]);
  const rejeitadas = new Set(p.ajustes?.rejeitadas ?? []);
  const preferidos = new Set(p.professores ?? []);
  for (const it of g.itens.values()) {
    if (vetos.has(it.code) || porQueNao(ctx, p, it.code) !== null) continue;
    let opcoes = opcoesDeTurma(ctx.turmas, it.code).filter((o) => choque(o.periodos, bloq).length === 0);
    // pacto: só a turma combinada, com peso que quase obriga (se não couber, por choque ou teto, a busca ainda acha grade)
    const fixa = p.fixas?.[it.code];
    const daFixa = fixa ? opcoes.filter((o) => o.turma === fixa) : [];
    if (daFixa.length) opcoes = daFixa;
    if (opcoes.length === 0) {
      avisos.push(`${it.name}: toda turma choca com um horário em que ${p.apelido} não pode`);
      continue;
    }
    const b = ctx.docentes;
    if (b) opcoes = opcoes.map((o) => ({ ...o, bonus: pontosTurma(b, docentesDe(b, it.code, o.turma), preferidos) }));
    if (rejeitadas.size) {
      opcoes = opcoes.filter((o) => !rejeitadas.has(`${it.code}/${o.turma}`));
      if (opcoes.length === 0) {
        avisos.push(`${it.name}: nenhuma das turmas que cabem serviu`);
        continue;
      }
    }
    if (temLimite(p.ajustes)) {
      const motivo = estoura(p.ajustes, [opcoes[0]]);
      opcoes = opcoes.filter((o) => !estoura(p.ajustes, [o]));
      if (opcoes.length === 0) {
        avisos.push(`${it.name}: sozinha passa do ${motivo}`);
        continue;
      }
    }
    const aceita = p.ajustes?.aceitas?.[it.code];
    if (aceita) opcoes = opcoes.map((o) => (o.turma === aceita ? { ...o, bonus: (o.bonus ?? 0) + PESO.aceita } : o));
    const co = [...(precisa(it.co, (c) => feitas.has(c), (c) => g.itens.has(c)) ?? [])];
    const motivo = it.obrigatoria ? "obrigatoria" : "quero";
    const base = (motivo === "obrigatoria" ? PESO.obrigatoria + PESO.altura * (alt.get(it.code) ?? 1) : PESO.quero) + (daFixa.length ? PESO.pacto : 0);
    lista.push({ code: it.code, name: it.name, ch: it.ch, motivo, base, opcoes, co });
  }
  lista.sort((a, b) => b.base - a.base || a.code.localeCompare(b.code));
  return { lista, avisos };
}

type Outras = Map<string, Map<string, string[]>>; // code → turma → apelidos (das outras pessoas)

function diasLivres(escolhas: { periodos: Periodo[] }[]): string[] {
  const usados = new Set(escolhas.flatMap((e) => e.periodos.flatMap((p) => p.blocos.map((b) => b[0]))));
  return DIAS_UTEIS.filter((d) => !usados.has(d)).map((d) => DIAS[d]);
}

/** As até 3 melhores grades da pessoa, com as escolhas das outras fixas. Busca em profundidade com poda. */
function melhores(p: PerfilParty, cands: Candidata[], outras: Outras, quantas = 3, maxNos = MAX_NOS): Opcao[] {
  // guarda as melhores 40 e depois escolhe 3 que mudem pelo menos duas escolhas entre si: sem isso as 3 opções
  // saem iguais a menos de uma subturma
  const k = 40;
  const junto = (c: Candidata, o: OpcaoTurma) => outras.get(c.code)?.get(o.turma) ?? [];
  const valor = (c: Candidata, o: OpcaoTurma) => c.base + (o.bonus ?? 0) + PESO.junto * junto(c, o).length;
  const maxValor = cands.map((c) => Math.max(...c.opcoes.map((o) => valor(c, o))));
  // o que ainda dá para somar a partir do índice i (para podar)
  const resto = maxValor.map((_, i) => maxValor.slice(i).reduce((a, b) => a + b, 0));
  const top: { pontos: number; sel: [number, number][] }[] = [];
  const chave = (sel: [number, number][]) => sel.map(([i, j]) => `${i}:${j}`).join(",");
  const vistos = new Set<string>();
  const sel: [number, number][] = [];
  let nos = 0;
  const limitado = temLimite(p.ajustes);
  const diaLivre = pesoDiaLivre(p.ajustes?.estilo);
  const pontosFinais = (base: number) => {
    const esc = sel.map(([i, j]) => cands[i].opcoes[j]);
    return base + diaLivre * diasLivres(esc).length + pontosEstilo(p.ajustes?.estilo, esc);
  };
  const coOk = () => {
    const tem = new Set(sel.map(([i]) => cands[i].code));
    return sel.every(([i]) => cands[i].co.every((c) => tem.has(c)));
  };
  const registrar = (base: number) => {
    if (!coOk()) return;
    const pts = pontosFinais(base);
    const kk = chave(sel);
    if (vistos.has(kk)) return;
    if (top.length >= k && pts <= top[top.length - 1].pontos) return;
    vistos.add(kk);
    top.push({ pontos: pts, sel: [...sel] });
    top.sort((a, b) => b.pontos - a.pontos || chave(a.sel).localeCompare(chave(b.sel)));
    if (top.length > k) top.pop();
  };
  const dfs = (i: number, ch: number, base: number, ocupado: Periodo[]) => {
    if (++nos > maxNos) return;
    if (i === cands.length) return registrar(base);
    // poda: nem pegando o máximo do que resta, mais todos os dias livres, passa da pior das k
    if (top.length >= k && base + resto[i] + diaLivre * DIAS_UTEIS.length <= top[top.length - 1].pontos) return;
    const c = cands[i];
    if (ch + c.ch <= p.chMax) {
      const ordem = c.opcoes.map((o, j) => [j, valor(c, o)] as const).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
      for (const [j, v] of ordem) {
        const o = c.opcoes[j];
        if (choque(ocupado, o.periodos).length) continue;
        if (limitado && estoura(p.ajustes, [...sel.map(([a, b]) => cands[a].opcoes[b]), o])) continue;
        sel.push([i, j]);
        dfs(i + 1, ch + c.ch, base + v, [...ocupado, ...o.periodos]);
        sel.pop();
      }
    }
    dfs(i + 1, ch, base, ocupado); // sem esta matéria
  };
  dfs(0, 0, 0, []);
  const diversas: typeof top = [];
  for (const t of top) {
    if (t.sel.length === 0) continue;
    const a = new Set(t.sel.map(([i, j]) => `${i}:${j}`));
    const difere = (u: (typeof top)[number]) => {
      const b = new Set(u.sel.map(([i, j]) => `${i}:${j}`));
      return [...a].filter((x) => !b.has(x)).length + [...b].filter((x) => !a.has(x)).length >= 4;
    };
    if (diversas.every(difere)) diversas.push(t);
    if (diversas.length === quantas) break;
  }
  return diversas
    .map((t) => {
      const escolhas: Escolha[] = t.sel.map(([i, j]) => {
        const c = cands[i];
        const o = c.opcoes[j];
        return { code: c.code, name: c.name, turma: o.turma, periodos: o.periodos, ch: c.ch, motivo: c.motivo, juntos: junto(c, o) };
      });
      return { escolhas, ch: escolhas.reduce((a, e) => a + e.ch, 0), pontos: t.pontos, diasLivres: diasLivres(escolhas) };
    });
}

/**
 * A melhor grade de uma pessoa sem a party em volta, com busca curta: é o que as perguntas da fase 1 usam, e lá a
 * resposta tem de vir na hora, no celular. A grade final sai de montarParty, com a busca inteira.
 */
export function montarSozinho(ctx: Contexto, p: PerfilParty, maxNos = 6_000): Opcao | null {
  return melhores(p, candidatas(ctx, p).lista, new Map(), 1, maxNos)[0] ?? null;
}

/** Monta a party: até 3 opções por pessoa e as turmas que o grupo paga junto. Mesmo grupo, mesmo resultado. */
export function montarParty(ctx: Contexto, perfis: PerfilParty[]): ResultadoParty {
  const ordenadas = [...perfis].sort((a, b) => a.apelido.localeCompare(b.apelido, "pt-BR") || JSON.stringify(a).localeCompare(JSON.stringify(b)));
  // apelido repetido vira "Ana (2)": o apelido é a chave de quem está em cada turma
  const usados = new Map<string, number>();
  const pessoas = ordenadas.map((p) => {
    const n = (usados.get(p.apelido) ?? 0) + 1;
    usados.set(p.apelido, n);
    return n === 1 ? p : { ...p, apelido: `${p.apelido} (${n})` };
  });
  const cands = pessoas.map((p) => candidatas(ctx, p));
  let atual: Opcao[][] = pessoas.map(() => []);
  const outrasDe = (idx: number): Outras => {
    const m: Outras = new Map();
    atual.forEach((ops, j) => {
      if (j === idx || !ops[0]) return;
      for (const e of ops[0].escolhas) {
        const porTurma = m.get(e.code) ?? new Map<string, string[]>();
        porTurma.set(e.turma, [...(porTurma.get(e.turma) ?? []), pessoas[j].apelido]);
        m.set(e.code, porTurma);
      }
    });
    return m;
  };
  const assinatura = (o: Opcao[][]) => o.map((ops) => (ops[0]?.escolhas ?? []).map((e) => `${e.code}/${e.turma}`).join(",")).join("|");
  let rodadas = 0;
  for (; rodadas < 8; rodadas++) {
    const antes = assinatura(atual);
    // uma pessoa de cada vez, já vendo o que as anteriores escolheram nesta rodada (sem isso, duas pessoas
    // trocam de turma uma para a da outra e ficam oscilando); a ordem é a do apelido, então não depende da entrada
    for (let i = 0; i < pessoas.length; i++) atual[i] = melhores(pessoas[i], cands[i].lista, outrasDe(i));
    if (assinatura(atual) === antes) break;
  }
  // "juntos" final, com as escolhas que ficaram
  const final = pessoas.map((_, i) => {
    const outras = outrasDe(i);
    return atual[i].map((op) => ({ ...op, escolhas: op.escolhas.map((e) => ({ ...e, juntos: outras.get(e.code)?.get(e.turma) ?? [] })) }));
  });
  const juntasMap = new Map<string, TurmaJunta>();
  final.forEach((ops, i) => {
    for (const e of ops[0]?.escolhas ?? []) {
      const k = `${e.code}/${e.turma}`;
      const t = juntasMap.get(k) ?? { code: e.code, name: e.name, turma: e.turma, periodos: e.periodos, quem: [], fora: [] };
      t.quem.push(pessoas[i].apelido);
      juntasMap.set(k, t);
    }
  });
  const juntas = [...juntasMap.values()].filter((t) => t.quem.length >= 2);
  for (const t of juntas) {
    pessoas.forEach((p, i) => {
      if (t.quem.includes(p.apelido)) return;
      const nao = porQueNao(ctx, p, t.code);
      // só explica para quem tem a ver com a matéria: precisa, quer ou não pode por requisito
      if (nao === "já pagou" || nao === "não é da estrutura dela" || nao === "não marcou Quero" || nao === "está pagando agora") return;
      if (nao) return void t.fora.push({ apelido: p.apelido, porque: nao });
      if (p.vetos?.includes(t.code) || p.ajustes?.puladas?.includes(t.code)) return void t.fora.push({ apelido: p.apelido, porque: "preferiu não pagar agora" });
      if (p.ajustes?.rejeitadas?.includes(`${t.code}/${t.turma}`)) return void t.fora.push({ apelido: p.apelido, porque: "preferiu outra turma" });
      const outra = final[i][0]?.escolhas.find((e) => e.code === t.code);
      if (outra) return void t.fora.push({ apelido: p.apelido, porque: `pegou a turma ${outra.turma}` });
      const bloq = choque([{ blocos: p.bloqueios, inicio: "0000-00-00", fim: "9999-99-99" }], t.periodos);
      if (bloq.length) return void t.fora.push({ apelido: p.apelido, porque: `choca com seu horário bloqueado de ${[...new Set(bloq.map(nomeDia))].join(" e ")}` });
      const minha = final[i][0]?.escolhas.find((e) => choque(e.periodos, t.periodos).length);
      if (minha) return void t.fora.push({ apelido: p.apelido, porque: `choca com ${minha.name}, que entrou na grade dela` });
      const ch = final[i][0]?.ch ?? 0;
      const it = ctx.grades.get(p.estrutura)!.itens.get(t.code)!;
      if (ch + it.ch > p.chMax) return void t.fora.push({ apelido: p.apelido, porque: `passaria do teto de ${p.chMax} h` });
      const lim = estoura(p.ajustes, [...(final[i][0]?.escolhas ?? []), t]);
      if (lim) return void t.fora.push({ apelido: p.apelido, porque: `passaria do ${lim}` });
      t.fora.push({ apelido: p.apelido, porque: "outras matérias pesaram mais na grade dela" });
    });
  }
  juntas.sort((a, b) => b.quem.length - a.quem.length || a.name.localeCompare(b.name, "pt-BR") || a.turma.localeCompare(b.turma));
  return {
    pessoas: pessoas.map((p, i) => ({ apelido: p.apelido, opcoes: final[i], candidatas: cands[i].lista.length, avisos: cands[i].avisos })),
    juntas,
    rodadas: rodadas + 1,
  };
}

/** Confere uma opção contra o perfil: sem choque, sem bloqueio, dentro do teto, requisito cumprido. Vazio = ok. */
export function conferirOpcao(ctx: Contexto, p: PerfilParty, o: Opcao): string[] {
  const erros: string[] = [];
  const bloq: Periodo[] = [{ blocos: p.bloqueios, inicio: "0000-00-00", fim: "9999-99-99" }];
  if (o.ch > p.chMax) erros.push(`${p.apelido}: ${o.ch} h passa do teto de ${p.chMax} h`);
  const lim = estoura(p.ajustes, o.escolhas);
  if (lim) erros.push(`${p.apelido}: passa do ${lim}`);
  for (const e of o.escolhas) {
    if (p.ajustes?.puladas?.includes(e.code)) erros.push(`${p.apelido}: ${e.code} foi deixada para depois`);
    if (p.ajustes?.rejeitadas?.includes(`${e.code}/${e.turma}`)) erros.push(`${p.apelido}: ${e.code} ${e.turma} foi recusada`);
  }
  const codes = new Set(o.escolhas.map((e) => e.code));
  if (codes.size !== o.escolhas.length) erros.push(`${p.apelido}: matéria repetida`);
  const g = ctx.grades.get(p.estrutura)!;
  const feitas = feitasDe(p);
  o.escolhas.forEach((e, i) => {
    const nao = porQueNao(ctx, p, e.code);
    if (nao) erros.push(`${p.apelido}: ${e.code} não podia (${nao})`);
    if (!opcoesDeTurma(ctx.turmas, e.code).some((x) => x.turma === e.turma)) erros.push(`${p.apelido}: ${e.code} turma ${e.turma} não existe`);
    if (choque(bloq, e.periodos).length) erros.push(`${p.apelido}: ${e.code} ${e.turma} cai num horário bloqueado`);
    for (const f of o.escolhas.slice(i + 1)) if (choque(e.periodos, f.periodos).length) erros.push(`${p.apelido}: ${e.code} ${e.turma} choca com ${f.code} ${f.turma}`);
    const it = g.itens.get(e.code);
    if (it && !satisfaz(it.co, (c) => feitas.has(c) || codes.has(c))) erros.push(`${p.apelido}: ${e.code} sem o correquisito`);
  });
  return erros;
}

/** Blocos ordenados → texto compacto no formato do SIGAA, agrupando dias com as mesmas aulas: ["3M1","5M1"] → "35M1". */
export function blocosParaCodigo(bs: Bloco[]): string {
  const porDiaTurno = new Map<string, string>();
  for (const b of [...new Set(bs)].sort(ordemBloco)) porDiaTurno.set(b.slice(0, 2), (porDiaTurno.get(b.slice(0, 2)) ?? "") + b.slice(2));
  const grupos = new Map<string, string>(); // turno+aulas → dias
  for (const [dt, aulas] of porDiaTurno) grupos.set(dt[1] + aulas, (grupos.get(dt[1] + aulas) ?? "") + dt[0]);
  return [...grupos.entries()].map(([ta, dias]) => `${dias}${ta}`).join(" ");
}
