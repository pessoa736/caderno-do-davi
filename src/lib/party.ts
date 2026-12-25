// Party da grade: várias pessoas, cada uma com o que já pagou, o que quer e os horários em que não pode, e as turmas
// do próximo semestre. O motor monta, para cada pessoa, até 3 grades sem choque de horário e dentro do teto de horas,
// e prefere turmas que sirvam a mais gente do grupo.
// Funções puras, sem React nem localStorage, para o `npm test` chamar direto (imports relativos com .ts).
//
// Como pontua (o maior ganha):
//   obrigatória    10 + 3 × altura (quantos semestres a cadeia de pré-requisitos que começa nela ainda pede)
//   optativa Quero  8
//   junto           +6 por amigo que pegou a mesma turma da mesma matéria
//   dia livre       +3 por dia de segunda a sexta sem aula; dia cheio: −1,5 por aula além de 8
//   professor       0 a 5 pela nota que os alunos dão no SIGAA, e +6 se a pessoa marcou que gosta (docentes.ts)
//   turma aceita    +40 na turma que a pessoa quis nas perguntas; turma recusada e matéria deixada para depois não entram
//   estilo          menos dias: dia livre vale 8, e dia cheio não desconta; dias leves: dia livre vale 0, e o desconto
//                   começa em 4 aulas; sem buraco: cada aula vaga no meio do dia tira 1,5 (party-ajustes.ts)
//   pacto           +1000 e só a turma combinada (a pessoa topou na votação do jogo); veto tira a matéria
// Depois disso, cada uma das melhores grades é completada com as optativas que o site sugere à pessoa (party-optativas.ts),
// até o teto de horas: elas não entram na conta de cima, então uma sugestão nunca tira a vaga de uma obrigatória nem de
// uma optativa que a pessoa pediu.
//   optativa sugerida  9, mais até 6 pela ordem da sugestão, 0,4 do ponto do professor e 3 por amigo na mesma turma (até 2);
//                      com menos de 60 h vale a parte dela
//   mínimo de matérias −30 por matéria que falta para ele: aí entra até a que os pesos de cima deixariam de fora
// Cada pessoa é otimizada com as escolhas das outras fixas, uma de cada vez, em rodadas, até ninguém mudar (no máximo
// 8 rodadas). A ordem em que os perfis chegam não muda o resultado: eles são ordenados pelo apelido antes.
import type { EstruturaId } from "../content/grade/tipos.ts";
import { docentesDe, pontosTurma, type BaseDocentes } from "./docentes.ts";
import { equivalentes, exprTexto, montarGrade, ocupadosDe, oQueFalta, precisa, satisfaz, type Grade } from "./grade.ts";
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

export type Motivo = "obrigatoria" | "quero" | "sugerida";

export interface Escolha {
  code: string;
  name: string;
  turma: string; // "01", "02A"… ou "01+01" quando a matéria tem teoria e prática em turmas separadas
  periodos: Periodo[];
  ch: number;
  motivo: Motivo;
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

const PESO = { obrigatoria: 10, altura: 3, quero: 8, junto: 6, aceita: 40, pacto: 1000, sugerida: 9, ordem: 6, falta: 30 };
const DIAS_UTEIS = ["2", "3", "4", "5", "6"];
const MAX_NOS = 60_000; // por busca; passou disso, fica a melhor achada até ali
const PERTO = 6; // a quantos pontos da melhor uma grade ainda concorre depois de completada

/** Uma opção de turma para uma matéria: a turma, ou a combinação teoria + prática. */
interface OpcaoTurma {
  turma: string;
  periodos: Periodo[];
  bonus?: number; // pontos do professor, para esta pessoa
  n?: number; // número da opção entre as candidatas da pessoa
}

interface Candidata {
  code: string;
  name: string;
  ch: number;
  motivo: Motivo;
  base: number;
  opcoes: OpcaoTurma[];
  co: string[]; // correquisitos que ainda faltam: precisam vir junto
}

export interface Candidatas {
  lista: Candidata[]; // obrigatórias, as que a pessoa marcou Quero e as que ela aceitou nas perguntas
  sugeridas: Candidata[]; // optativas que o site sugere a ela: só completam a grade
  avisos: string[];
  batem: (a: OpcaoTurma, b: OpcaoTurma) => boolean; // choque de horário entre duas opções, calculado uma vez só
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

/** A pessoa quer esta optativa: marcou Quero na Grade ou aceitou uma turma dela na party. */
const escolheu = (p: PerfilParty, code: string) => p.marcas[code] === "quero" || p.ajustes?.aceitas?.[code] !== undefined;
/** É o site que sugere esta optativa, e a pessoa ainda não disse nada dela. */
const soSugerida = (p: PerfilParty, code: string) => !escolheu(p, code) && !!p.ajustes?.sugeridas?.includes(code);

/**
 * Horas de um semestre cheio na estrutura, de 30 em 30: a média para terminar no prazo ou o semestre mais pesado das
 * obrigatórias, o que for maior. É o teto de horas de quem deixa no automático.
 */
export function semestreCheio(g: Grade): number {
  const nivel = new Map<number, number>();
  for (const it of g.itens.values()) if (it.obrigatoria) nivel.set(it.nivel ?? 0, (nivel.get(it.nivel ?? 0) ?? 0) + it.ch);
  const e = g.estrutura;
  return Math.min(e.chMaxPeriodo, 30 * Math.ceil(Math.max((e.chTotal - e.chCompl) / e.prazoPadrao, ...nivel.values()) / 30));
}

/** Por que a pessoa não pode pagar `code` no próximo semestre, ou null se pode (e tem turma). */
export function porQueNao(ctx: Contexto, p: PerfilParty, code: string): string | null {
  const g = ctx.grades.get(p.estrutura)!;
  const it = g.itens.get(code);
  const feitas = feitasDe(p);
  if (feitas.has(code)) return p.marcas[code] === "cursando" ? "está pagando agora" : "já pagou";
  if (!it) return "não é da estrutura dela";
  if (!it.obrigatoria && !escolheu(p, code) && !soSugerida(p, code)) return "não marcou Quero";
  if (!satisfaz(it.pre, (c) => feitas.has(c))) {
    const falta = precisa(it.pre, (c) => feitas.has(c), (c) => g.itens.has(c));
    const nomes = falta ? [...falta].map((c) => g.itens.get(c)?.name ?? c) : null;
    return nomes?.length ? `falta ${nomes.join(" e ")}` : `falta ${exprTexto(it.pre)}`;
  }
  if (opcoesDeTurma(ctx.turmas, code).length === 0) return "sem turma no semestre";
  return null;
}

/** Os horários em que a pessoa não pode, como um período que vale o ano todo. */
const bloqueioDe = (p: PerfilParty): Periodo[] => (p.bloqueios.length ? [{ blocos: p.bloqueios, inicio: "0000-00-00", fim: "9999-99-99" }] : []);

/**
 * As turmas de uma matéria que servem à pessoa: nos horários livres, fora as que ela recusou e as que sozinhas já passam
 * dos limites, com os pontos do professor. Com pacto, só a combinada. Vazio, `porque` termina a frase "Cálculo II: …".
 */
export function turmasQueServem(ctx: Contexto, p: PerfilParty, code: string): { opcoes: OpcaoTurma[]; pacto: boolean; porque: string } {
  const nada = (porque: string) => ({ opcoes: [], pacto: false, porque });
  const bloq = bloqueioDe(p);
  let opcoes = opcoesDeTurma(ctx.turmas, code).filter((o) => choque(o.periodos, bloq).length === 0);
  if (!opcoes.length) return nada(`toda turma choca com um horário em que ${p.apelido} não pode`);
  // pacto: só a turma combinada, com peso que quase obriga (se não couber, por choque ou teto, a busca ainda acha grade)
  const fixa = p.fixas?.[code];
  const pacto = !!fixa && opcoes.some((o) => o.turma === fixa);
  if (pacto) opcoes = opcoes.filter((o) => o.turma === fixa);
  const rejeitadas = p.ajustes?.rejeitadas;
  if (rejeitadas?.length) opcoes = opcoes.filter((o) => !rejeitadas.includes(`${code}/${o.turma}`));
  if (!opcoes.length) return nada("nenhuma das turmas que cabem serviu");
  if (temLimite(p.ajustes)) {
    const motivo = estoura(p.ajustes, [opcoes[0]]);
    opcoes = opcoes.filter((o) => !estoura(p.ajustes, [o]));
    if (!opcoes.length) return nada(`sozinha passa do ${motivo}`);
  }
  const b = ctx.docentes;
  if (b) {
    const preferidos = new Set(p.professores ?? []);
    opcoes = opcoes.map((o) => ({ ...o, bonus: pontosTurma(b, docentesDe(b, code, o.turma), preferidos) }));
  }
  return { opcoes, pacto, porque: "" };
}

/** As matérias que a pessoa pode pagar no próximo semestre e têm turma, com as turmas que servem a ela. */
export function candidatas(ctx: Contexto, p: PerfilParty): Candidatas {
  const g = ctx.grades.get(p.estrutura);
  if (!g) return { lista: [], sugeridas: [], avisos: [`estrutura desconhecida: ${p.estrutura}`], batem: () => false };
  const feitas = feitasDe(p);
  const quero = [...g.itens.values()].filter((it) => !it.obrigatoria && escolheu(p, it.code)).map((it) => it.code);
  const alt = alturas(g, feitas, quero);
  const lista: Candidata[] = [];
  const sugeridas: Candidata[] = [];
  const avisos: string[] = [];
  const vetos = new Set([...(p.vetos ?? []), ...(p.ajustes?.puladas ?? [])]);
  const minhas = ocupadosDe(g, [...Object.keys(p.marcas), ...Object.keys(p.ajustes?.aceitas ?? {})]);
  for (const it of g.itens.values()) {
    if (vetos.has(it.code) || porQueNao(ctx, p, it.code) !== null) continue;
    const sugestao = !it.obrigatoria && soSugerida(p, it.code);
    if (sugestao && equivalentes(g, it.code).some((c) => minhas.has(c))) continue; // a mesma matéria com outro código
    const { opcoes: servem, pacto, porque } = turmasQueServem(ctx, p, it.code);
    if (!servem.length) {
      if (!sugestao) avisos.push(`${it.name}: ${porque}`); // sugestão que não cabe só dá lugar a outra
      continue;
    }
    let opcoes = servem;
    const aceita = p.ajustes?.aceitas?.[it.code];
    if (aceita) opcoes = opcoes.map((o) => (o.turma === aceita ? { ...o, bonus: (o.bonus ?? 0) + PESO.aceita } : o));
    const co = [...(precisa(it.co, (c) => feitas.has(c), (c) => g.itens.has(c)) ?? [])];
    if (sugestao && !pacto) {
      const s = p.ajustes!.sugeridas!;
      sugeridas.push({ code: it.code, name: it.name, ch: it.ch, motivo: "sugerida", base: PESO.sugerida + PESO.ordem * (1 - s.indexOf(it.code) / s.length), opcoes, co });
      continue;
    }
    const motivo = it.obrigatoria ? "obrigatoria" : "quero";
    const base = (motivo === "obrigatoria" ? PESO.obrigatoria + PESO.altura * (alt.get(it.code) ?? 1) : PESO.quero) + (pacto ? PESO.pacto : 0);
    lista.push({ code: it.code, name: it.name, ch: it.ch, motivo, base, opcoes, co });
  }
  for (const l of [lista, sugeridas]) l.sort((a, b) => b.base - a.base || a.code.localeCompare(b.code));
  let n = 0;
  for (const c of [...lista, ...sugeridas]) c.opcoes = c.opcoes.map((o) => ({ ...o, n: n++ }));
  const par = new Int8Array(n * n);
  const batem = (a: OpcaoTurma, b: OpcaoTurma) => (par[a.n! * n + b.n!] ||= choque(a.periodos, b.periodos).length ? 2 : 1) === 2;
  return { lista, sugeridas, avisos, batem };
}

type Outras = Map<string, Map<string, string[]>>; // code → turma → apelidos (das outras pessoas)

function diasLivres(escolhas: { periodos: Periodo[] }[]): string[] {
  const usados = new Set(escolhas.flatMap((e) => e.periodos.flatMap((p) => p.blocos.map((b) => b[0]))));
  return DIAS_UTEIS.filter((d) => !usados.has(d)).map((d) => DIAS[d]);
}

interface Passo {
  c: Candidata;
  o: OpcaoTurma;
}
interface Achada {
  pontos: number; // com os dias livres, o estilo e o mínimo de matérias
  bruto: number; // só a soma das matérias
  ch: number;
  sel: Passo[];
}
const chave = (sel: Passo[]) => sel.map(({ c, o }) => `${c.code}/${o.turma}`).join();
const melhorPrimeiro = (a: Achada, b: Achada) => b.pontos - a.pontos || chave(a.sel).localeCompare(chave(b.sel));

/**
 * As `k` melhores grades com `cands`, a partir da grade `de` (ausente = do zero). Busca em profundidade com poda.
 * `minimo` = quantas matérias a grade precisa ter; cada uma que falta desconta. `rebaixa` = quanto vale uma sugestão.
 */
function buscar(p: PerfilParty, cands: Candidata[], batem: Candidatas["batem"], outras: Outras, k: number, maxNos: number, { de, minimo = 0, rebaixa = 1 }: { de?: Achada; minimo?: number; rebaixa?: number } = {}): Achada[] {
  const junto = (c: Candidata, o: OpcaoTurma) => outras.get(c.code)?.get(o.turma)?.length ?? 0;
  const valor = (c: Candidata, o: OpcaoTurma) =>
    c.motivo === "sugerida" ? rebaixa * (c.base + 0.4 * (o.bonus ?? 0) + 3 * Math.min(2, junto(c, o))) * Math.min(1, c.ch / 60) : c.base + (o.bonus ?? 0) + PESO.junto * junto(c, o);
  const ordem = cands.map((c) => c.opcoes.map((o) => ({ o, v: valor(c, o) })).sort((a, b) => b.v - a.v || a.o.n! - b.o.n!));
  // para podar: o máximo que as matérias de i em diante ainda somam em h horas, enchendo pelas de mais pontos por hora
  const porHora = cands.map((c, i) => ({ v: ordem[i][0].v, ch: c.ch }));
  const sufixo = porHora.map((_, i) => porHora.slice(i).sort((a, b) => b.v / b.ch - a.v / a.ch));
  const cabe = (i: number, h: number) => {
    let soma = 0;
    for (const x of sufixo[i]) {
      if (x.ch >= h) return soma + (x.v * h) / x.ch;
      soma += x.v;
      h -= x.ch;
    }
    return soma;
  };
  // e quantas matérias ainda cabem em h horas, pegando as menores
  const menores = cands.map((_, i) => cands.slice(i).map((c) => c.ch).sort((a, b) => a - b));
  const maisMaterias = (i: number, h: number) => {
    let n = 0;
    for (const ch of menores[i]) if ((h -= ch) < 0) break; else n++;
    return n;
  };
  const top: Achada[] = [];
  const vistos = new Set<string>();
  const sel: Passo[] = [...(de?.sel ?? [])];
  let nos = 0;
  const limitado = temLimite(p.ajustes);
  const diaLivre = pesoDiaLivre(p.ajustes?.estilo);
  const livresAteAqui = diaLivre * diasLivres(sel.map((s) => s.o)).length;
  const registrar = (bruto: number, ch: number) => {
    const tem = new Set(sel.map((s) => s.c.code));
    if (!sel.every((s) => s.c.co.every((c) => tem.has(c)))) return;
    const esc = sel.map((s) => s.o);
    const pontos = bruto + diaLivre * diasLivres(esc).length + pontosEstilo(p.ajustes?.estilo, esc) - PESO.falta * Math.max(0, minimo - sel.length);
    if (top.length >= k && pontos <= top[top.length - 1].pontos) return;
    const kk = chave(sel);
    if (vistos.has(kk)) return;
    vistos.add(kk);
    top.push({ pontos, bruto, ch, sel: [...sel] });
    top.sort(melhorPrimeiro);
    if (top.length > k) top.pop();
  };
  const dfs = (i: number, ch: number, bruto: number) => {
    if (++nos > maxNos) return;
    if (i === cands.length) return registrar(bruto, ch);
    // nem pegando o máximo que cabe, mais todos os dias livres, passa da pior das k
    if (top.length >= k) {
      const falta = minimo > sel.length ? Math.max(0, minimo - sel.length - maisMaterias(i, p.chMax - ch)) : 0;
      if (bruto + cabe(i, p.chMax - ch) + livresAteAqui - PESO.falta * falta <= top[top.length - 1].pontos) return;
    }
    const c = cands[i];
    if (ch + c.ch <= p.chMax)
      for (const { o, v } of ordem[i]) {
        if (sel.some((s) => batem(s.o, o))) continue;
        if (limitado && estoura(p.ajustes, [...sel.map((s) => s.o), o])) continue;
        sel.push({ c, o });
        dfs(i + 1, ch + c.ch, bruto + v);
        sel.pop();
      }
    dfs(i + 1, ch, bruto); // sem esta matéria
  };
  dfs(0, de?.ch ?? 0, de?.bruto ?? 0);
  return top;
}

/** As até 3 melhores grades da pessoa, com as escolhas das outras fixas. */
function melhores(p: PerfilParty, cs: Candidatas, outras: Outras, quantas = 3, maxNos = MAX_NOS): Opcao[] {
  // guarda as melhores 40 e depois escolhe 3 que mudem pelo menos duas escolhas entre si: sem isso as 3 opções
  // saem iguais a menos de uma subturma
  let top = buscar(p, cs.lista, cs.batem, outras, 40, maxNos);
  // para quem quer ir menos dias, ficar em casa pode pontuar mais que a única matéria que falta: a grade vazia só vale
  // quando não há outra
  if (top.some((t) => t.sel.length)) top = top.filter((t) => t.sel.length);
  const minimo = p.ajustes?.semMin ?? 0;
  if (top.length && (cs.sugeridas.length || minimo)) {
    // com menos matérias do que a melhor, a base daria à sugestão a vaga de uma obrigatória
    const bases = top.filter((t) => t.pontos >= top[0].pontos - PERTO && t.sel.length >= top[0].sel.length).slice(0, maxNos < MAX_NOS ? 3 : 8);
    top = bases
      .flatMap((b) => {
        const fora = minimo ? cs.lista.filter((c) => !b.sel.some((s) => s.c === c)) : [];
        return buscar(p, [...fora, ...cs.sugeridas], cs.batem, outras, 3, Math.ceil(maxNos / bases.length), { de: b, minimo });
      })
      .sort(melhorPrimeiro);
  }
  if (top.length && top[0].sel.length < minimo) {
    // completar não bastou: começa de novo, só com o que a pessoa escolheu ou combinou, e agora pode trocar uma matéria
    // grande por duas pequenas. Aqui a sugestão vale menos que qualquer matéria que ela deve ou pediu, para só fazer número
    const presas = top[0].sel.filter(({ c, o }) => p.ajustes?.aceitas?.[c.code] === o.turma || p.fixas?.[c.code] === o.turma);
    const de = { sel: presas, ch: presas.reduce((a, s) => a + s.c.ch, 0), bruto: 0, pontos: 0 };
    const leves = [...cs.lista, ...cs.sugeridas].filter((c) => !presas.some((s) => s.c === c)).sort((a, b) => a.ch - b.ch || b.base - a.base || a.code.localeCompare(b.code));
    const outra = buscar(p, leves, cs.batem, outras, 3, Math.ceil(maxNos / 3), { de, minimo, rebaixa: 0.3 });
    if (outra.length && outra[0].sel.length > top[0].sel.length) top = outra;
  }
  const diversas: Achada[] = [];
  for (const t of top) {
    if (t.sel.length === 0) continue;
    const a = new Set(t.sel.map((s) => chave([s])));
    const difere = (u: Achada) => {
      const b = new Set(u.sel.map((s) => chave([s])));
      return [...a].filter((x) => !b.has(x)).length + [...b].filter((x) => !a.has(x)).length >= 4;
    };
    if (diversas.every(difere)) diversas.push(t);
    if (diversas.length === quantas) break;
  }
  return diversas.map((t) => ({
    escolhas: t.sel.map(({ c, o }) => ({ code: c.code, name: c.name, turma: o.turma, periodos: o.periodos, ch: c.ch, motivo: c.motivo, juntos: outras.get(c.code)?.get(o.turma) ?? [] })),
    ch: t.ch,
    pontos: t.pontos,
    diasLivres: diasLivres(t.sel.map((s) => s.o)),
  }));
}

/**
 * A melhor grade de uma pessoa sem a party em volta, com busca curta: é o que as perguntas da fase 1 usam, e lá a
 * resposta tem de vir na hora, no celular. A grade final sai de montarParty, com a busca inteira.
 */
export function montarSozinho(ctx: Contexto, p: PerfilParty, maxNos = 6_000): Opcao | null {
  return melhores(p, candidatas(ctx, p), new Map(), 1, maxNos)[0] ?? null;
}

/** Por que uma turma que a pessoa pode pagar não entrou na grade `op` dela. */
export function porQueFicouFora(ctx: Contexto, p: PerfilParty, op: Opcao | null | undefined, t: { code: string; turma: string; periodos: Periodo[] }): string {
  if (p.vetos?.includes(t.code) || p.ajustes?.puladas?.includes(t.code)) return "preferiu não pagar agora";
  if (p.ajustes?.rejeitadas?.includes(`${t.code}/${t.turma}`)) return "preferiu outra turma";
  const escolhas = op?.escolhas ?? [];
  const outra = escolhas.find((e) => e.code === t.code);
  if (outra) return `pegou a turma ${outra.turma}`;
  const bloq = choque(bloqueioDe(p), t.periodos);
  if (bloq.length) return `choca com seu horário bloqueado de ${[...new Set(bloq.map(nomeDia))].join(" e ")}`;
  const minha = escolhas.find((e) => choque(e.periodos, t.periodos).length);
  if (minha) return `choca com ${minha.name}, que entrou na grade`;
  if ((op?.ch ?? 0) + ctx.grades.get(p.estrutura)!.itens.get(t.code)!.ch > p.chMax) return `passaria do teto de ${p.chMax} h`;
  const lim = estoura(p.ajustes, [...escolhas, t]);
  return lim ? `passaria do ${lim}` : "outras matérias pesaram mais na grade";
}

/**
 * O teto de horas em número, que nunca passa do teto do SIGAA. 0 é o automático: um semestre cheio, ou o que faltar para
 * o mínimo de matérias da pessoa, contando 60 h em cada uma além das obrigatórias e das que ela quer.
 */
export function tetoDeHoras(ctx: Contexto, p: Omit<PerfilParty, "chMax">, chMax: number): number {
  const g = ctx.grades.get(p.estrutura);
  if (!g) return chMax || 360;
  const sigaa = g.estrutura.chMaxPeriodo;
  if (chMax) return Math.min(sigaa, chMax);
  const cheio = semestreCheio(g);
  const { semMin = 0, sugeridas: _s, ...ajustes } = p.ajustes ?? {};
  if (60 * semMin <= cheio) return cheio; // matéria de mais de 60 h é rara, e aí o motor avisa
  const so = montarSozinho(ctx, { ...p, chMax: cheio, ajustes });
  return Math.min(sigaa, Math.max(cheio, (so?.ch ?? 0) + 60 * (semMin - (so?.escolhas.length ?? 0))));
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
    for (let i = 0; i < pessoas.length; i++) atual[i] = melhores(pessoas[i], cands[i], outrasDe(i));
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
      if (soSugerida(p, t.code)) return; // ela não pediu esta: era só uma das sugestões do site
      t.fora.push({ apelido: p.apelido, porque: nao ?? porQueFicouFora(ctx, p, final[i][0], t) });
    });
  }
  juntas.sort((a, b) => b.quem.length - a.quem.length || a.name.localeCompare(b.name, "pt-BR") || a.turma.localeCompare(b.turma));
  return {
    pessoas: pessoas.map((p, i) => {
      const n = final[i][0]?.escolhas.length ?? 0;
      const min = p.ajustes?.semMin ?? 0;
      const avisos = n < min ? [`mínimo de ${min} matérias: só ${n === 1 ? "coube 1" : `couberam ${n}`} nos horários e limites de ${p.apelido}`, ...cands[i].avisos] : cands[i].avisos;
      return { apelido: p.apelido, opcoes: final[i], candidatas: cands[i].lista.length, avisos };
    }),
    juntas,
    rodadas: rodadas + 1,
  };
}

/** Confere uma opção contra o perfil: sem choque, sem bloqueio, dentro do teto, requisito cumprido. Vazio = ok. */
export function conferirOpcao(ctx: Contexto, p: PerfilParty, o: Opcao): string[] {
  const erros: string[] = [];
  const bloq = bloqueioDe(p);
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
