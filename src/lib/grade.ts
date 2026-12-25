// Grade curricular: requisitos, árvore, planejador de semestres e índices acadêmicos da UFRN.
// Funções puras, sem React nem localStorage, para o `npm test` chamar direto (imports relativos com .ts).
import { semAcento } from "./texto.ts";
import type { Componente, Estrutura } from "../content/grade/tipos.ts";

// ---------------------------------------------------------------------------------------------
// Expressões de requisito do SIGAA: "( ECT3207 )", "( ECT3101 OU ECT2101 ) E ( ECT3102 )", "-".
// ---------------------------------------------------------------------------------------------

export type Expr = string | { op: "E" | "OU"; args: Expr[] };

const CODIGO = /^[A-Z]{3}\d{4}(\.\d)?$/;

/** Lê a expressão do SIGAA. "-" ou vazio = sem requisito (null). Lança erro se não entender. */
export function lerExpr(s: string | null | undefined): Expr | null {
  if (!s) return null;
  const t = s.replace(/\(/g, " ( ").replace(/\)/g, " ) ").trim().split(/\s+/).filter(Boolean);
  if (t.length === 0 || (t.length === 1 && t[0] === "-")) return null;
  let i = 0;
  // OU tem a menor precedência, E fica entre os dois: a E b OU c = (a E b) OU c
  const ou = (): Expr => {
    const args = [e()];
    while (t[i] === "OU") {
      i++;
      args.push(e());
    }
    return args.length === 1 ? args[0] : { op: "OU", args };
  };
  const e = (): Expr => {
    const args = [atomo()];
    while (t[i] === "E") {
      i++;
      args.push(atomo());
    }
    return args.length === 1 ? args[0] : { op: "E", args };
  };
  const atomo = (): Expr => {
    const x = t[i++];
    if (x === "(") {
      const r = ou();
      if (t[i++] !== ")") throw new Error(`parêntese sem fechar em "${s}"`);
      return r;
    }
    if (x && CODIGO.test(x)) return x;
    throw new Error(`não entendi "${x}" em "${s}"`);
  };
  const r = ou();
  if (i !== t.length) throw new Error(`sobrou "${t.slice(i).join(" ")}" em "${s}"`);
  return r;
}

export function codigosDe(e: Expr | null, out = new Set<string>()): Set<string> {
  if (!e) return out;
  if (typeof e === "string") out.add(e);
  else for (const a of e.args) codigosDe(a, out);
  return out;
}

export function satisfaz(e: Expr | null, tem: (c: string) => boolean): boolean {
  if (!e) return true;
  if (typeof e === "string") return tem(e);
  return e.op === "E" ? e.args.every((a) => satisfaz(a, tem)) : e.args.some((a) => satisfaz(a, tem));
}

/** Texto curto para a interface: "ECT3207 e (ECT3101 ou ECT2101)". */
export function exprTexto(e: Expr | null, nome?: (c: string) => string, raiz = true): string {
  if (!e) return "nenhum";
  if (typeof e === "string") return nome ? nome(e) : e;
  const s = e.args.map((a) => exprTexto(a, nome, false)).join(e.op === "E" ? " e " : " ou ");
  return raiz ? s : `(${s})`;
}

// ---------------------------------------------------------------------------------------------
// Grade montada: componentes da estrutura com requisitos já lidos.
// ---------------------------------------------------------------------------------------------

export interface Item {
  code: string;
  name: string;
  ch: number;
  nivel: number | null; // semestre ideal (só obrigatórias)
  obrigatoria: boolean;
  pre: Expr | null;
  co: Expr | null;
  equiv: string | null;
  obs?: string;
}

export interface Grade {
  estrutura: Estrutura;
  itens: Map<string, Item>;
  /** quem tem `code` no pré-requisito (para a frente na árvore) */
  libera: Map<string, string[]>;
  /** quem tem `code` no correquisito */
  coDe: Map<string, string[]>;
}

export function montarGrade(estrutura: Estrutura, comps: Record<string, Componente>): Grade {
  const itens = new Map<string, Item>();
  const add = (code: string, nivel: number | null, obrigatoria: boolean) => {
    const c = comps[code];
    if (!c) throw new Error(`componente ${code} da estrutura ${estrutura.id} sem detalhe`);
    itens.set(code, { code, name: c.name, ch: c.ch, nivel, obrigatoria, pre: lerExpr(c.pre), co: lerExpr(c.co), equiv: c.equiv, obs: c.obs });
  };
  for (const o of estrutura.obrigatorias) add(o.code, o.nivel, true);
  for (const code of estrutura.optativas) if (!itens.has(code)) add(code, null, false);
  const libera = new Map<string, string[]>();
  const coDe = new Map<string, string[]>();
  for (const it of itens.values()) {
    for (const c of codigosDe(it.pre)) if (itens.has(c)) libera.set(c, [...(libera.get(c) ?? []), it.code]);
    for (const c of codigosDe(it.co)) if (itens.has(c)) coDe.set(c, [...(coDe.get(c) ?? []), it.code]);
  }
  return { estrutura, itens, libera, coDe };
}

/**
 * Pré-requisitos "efetivos" dentro da grade: para cada OU, o ramo que já está feito; senão o ramo
 * que está no conjunto `alvo` (o que vai ser cursado) com menos coisa; senão null (não dá dentro da grade).
 * Devolve o conjunto mínimo de códigos que precisam ser cursados antes.
 */
export function precisa(e: Expr | null, feito: (c: string) => boolean, possivel: (c: string) => boolean): Set<string> | null {
  if (!e) return new Set();
  if (typeof e === "string") return feito(e) ? new Set() : possivel(e) ? new Set([e]) : null;
  if (e.op === "E") {
    const out = new Set<string>();
    for (const a of e.args) {
      const r = precisa(a, feito, possivel);
      if (!r) return null;
      r.forEach((x) => out.add(x));
    }
    return out;
  }
  let melhor: Set<string> | null = null;
  for (const a of e.args) {
    const r = precisa(a, feito, possivel);
    if (r && (!melhor || r.size < melhor.size)) melhor = r;
    if (melhor && melhor.size === 0) break;
  }
  return melhor;
}

// ---------------------------------------------------------------------------------------------
// Árvore: camada de cada componente = maior cadeia de pré-requisitos dentro do conjunto mostrado.
// ---------------------------------------------------------------------------------------------

export interface No {
  code: string;
  camada: number;
  deps: string[]; // pré-requisitos mostrados (arestas cheias)
  cos: string[]; // correquisitos mostrados (arestas tracejadas)
}

export function arvore(g: Grade, codigos: string[]): No[] {
  const mostra = new Set(codigos);
  const deps = new Map<string, string[]>();
  for (const c of codigos) {
    const it = g.itens.get(c)!;
    deps.set(c, [...codigosDe(it.pre)].filter((x) => mostra.has(x) && x !== c));
  }
  const camada = new Map<string, number>();
  const visit = (c: string, pilha: Set<string>): number => {
    if (camada.has(c)) return camada.get(c)!;
    if (pilha.has(c)) throw new Error(`ciclo de pré-requisito em ${c}`);
    pilha.add(c);
    const d = deps.get(c)!;
    const v = d.length ? 1 + Math.max(...d.map((x) => visit(x, pilha))) : 0;
    pilha.delete(c);
    camada.set(c, v);
    return v;
  };
  for (const c of codigos) visit(c, new Set());
  return codigos.map((c) => ({
    code: c,
    camada: camada.get(c)!,
    deps: deps.get(c)!,
    cos: [...codigosDe(g.itens.get(c)!.co)].filter((x) => mostra.has(x) && x !== c),
  }));
}

/**
 * Posição de cada nó: coluna = camada, linha = ordem dentro da coluna. A ordem começa pela
 * `chave` (semestre ideal, código) e passa duas vezes pelo baricentro dos pré-requisitos, o que
 * diminui cruzamento de setas sem biblioteca de grafo.
 */
export function posicoes(nos: No[], chave: (code: string) => string): Map<string, { col: number; lin: number }> {
  const cols: string[][] = [];
  for (const n of nos) (cols[n.camada] ??= []).push(n.code);
  cols.forEach((c) => c.sort((a, b) => chave(a).localeCompare(chave(b))));
  const porCode = new Map(nos.map((n) => [n.code, n]));
  const lin = new Map<string, number>();
  const marca = () => cols.forEach((c) => c.forEach((code, i) => lin.set(code, i)));
  marca();
  for (let passo = 0; passo < 2; passo++) {
    for (let k = 1; k < cols.length; k++) {
      const bari = (code: string) => {
        const d = porCode.get(code)!.deps;
        return d.length ? d.reduce((a, x) => a + lin.get(x)!, 0) / d.length : lin.get(code)!;
      };
      const b = new Map(cols[k].map((c) => [c, bari(c)]));
      cols[k].sort((x, y) => b.get(x)! - b.get(y)! || chave(x).localeCompare(chave(y)));
      marca();
    }
  }
  const out = new Map<string, { col: number; lin: number }>();
  cols.forEach((c, col) => c.forEach((code, i) => out.set(code, { col, lin: i })));
  return out;
}

/** Tudo o que vem antes (ancestrais) e tudo o que vem depois (descendentes) de `code` na árvore. */
export function cadeia(nos: No[], code: string): { antes: Set<string>; depois: Set<string> } {
  const porCode = new Map(nos.map((n) => [n.code, n]));
  const filhos = new Map<string, string[]>();
  for (const n of nos) for (const d of [...n.deps, ...n.cos]) filhos.set(d, [...(filhos.get(d) ?? []), n.code]);
  const antes = new Set<string>();
  const pilha = [code];
  while (pilha.length) {
    const n = porCode.get(pilha.pop()!);
    if (!n) continue;
    for (const d of [...n.deps, ...n.cos]) if (!antes.has(d)) antes.add(d), pilha.push(d);
  }
  const depois = new Set<string>();
  pilha.push(code);
  while (pilha.length) for (const f of filhos.get(pilha.pop()!) ?? []) if (!depois.has(f)) depois.add(f), pilha.push(f);
  return { antes, depois };
}

// ---------------------------------------------------------------------------------------------
// Planejador
// ---------------------------------------------------------------------------------------------

export interface EntradaPlano {
  feitas: string[]; // aprovadas (ou cursando, se a pessoa quiser contar como feitas)
  quero: string[]; // optativas que pretende pagar
  meta: number; // semestres que faltam, na vontade da pessoa
  chMax: number; // teto de carga horária por semestre
  maxMaterias?: number; // teto de matérias por semestre (perfis); 0 ou ausente = sem teto de matérias
  frente?: boolean; // enche cada semestre até os tetos, na ordem, sem repartir: o perfil Humanamente impossível
  sugerir?: ContextoSugestao; // presente = troca as vagas de optativa por optativas sugeridas para a pessoa
  // as turmas do próximo semestre, quando já se sabe quais são (src/lib/plano-turmas.ts)
  semTurma?: string[]; // códigos sem turma nele: entram a partir do 2º semestre do plano
  cabe?: (codigos: string[]) => boolean; // estas matérias têm turmas que não batem umas com as outras?
}

/** O que o site sabe da pessoa para sugerir optativas: notas do histórico ou da calculadora e as outras estruturas. */
export interface ContextoSugestao {
  notas: Record<string, number>; // código → média final, das linhas dos índices; aprovadas e cursadas fora da grade também valem
  outras: { nome: string; obrigatorias: string[] }[]; // obrigatórias de outras estruturas do curso, como a ênfase
  nomes?: Record<string, string>; // nome das matérias de fora da grade, para escrever o motivo
}

// Perfis de ritmo do plano. As faixas são de matérias por semestre, e vaga de optativa conta como uma; o teto de
// horas do SIGAA vale sempre. O mais pesado enche cada semestre até o teto, na ordem; os outros usam o máximo da
// faixa como teto e repartem por igual. Como as faixas se sobrepõem, cada perfil termina pelo menos um semestre
// depois do anterior quando a média continua dentro da própria faixa; senão os dois empatam, e a página diz.
// "Personalizado" é a meta de semestres e o teto de horas escolhidos à mão.
export type PerfilId = "impossivel" | "semvida" | "adequado" | "trabalho" | "eterno" | "personalizado";
export const PERFIS: { id: PerfilId; nome: string; faixa: string; min?: number; max?: number }[] = [
  { id: "impossivel", nome: "Humanamente impossível", faixa: "no limite de horas do SIGAA" },
  { id: "semvida", nome: "Sem vida", faixa: "7 a 9 matérias por semestre", min: 7, max: 9 },
  { id: "adequado", nome: "Adequado", faixa: "5 a 7 matérias por semestre", min: 5, max: 7 },
  { id: "trabalho", nome: "Trabalho ou faço estágio", faixa: "4 a 6 matérias por semestre", min: 4, max: 6 },
  { id: "eterno", nome: "Viver pra sempre na ECT", faixa: "até 4 matérias por semestre", max: 4 },
  { id: "personalizado", nome: "Personalizado", faixa: "meta de semestres e teto de horas à mão" },
];

export type PerfilRitmo = Exclude<PerfilId, "personalizado">;

/**
 * Entradas do planejador para todos os perfis de uma vez, do mais pesado ao mais leve. Cada um tem o teto de horas
 * do SIGAA e o teto de matérias da faixa. Semestres: o menor número S que o teto permite, mas, se o perfil anterior
 * terminou em S ou depois, S passa a ser um a mais que o anterior quando a média N/S continua no mínimo da faixa.
 * Sem essa regra, faixas que se sobrepõem davam o mesmo plano: 30 matérias com teto 7 ou 6 viram 5 × 6 nos dois.
 */
export function entradasDosPerfis(g: Grade, base: Pick<EntradaPlano, "feitas" | "quero" | "sugerir" | "semTurma" | "cabe">): Record<PerfilRitmo, EntradaPlano> {
  const out = {} as Record<PerfilRitmo, EntradaPlano>;
  let anterior = 0;
  for (const p of PERFIS) {
    if (p.id === "personalizado") continue;
    const ent: EntradaPlano = { ...base, sugerir: undefined, meta: 99, chMax: g.estrutura.chMaxPeriodo, ...(p.max ? { maxMaterias: p.max } : {}) };
    const r = planejar(g, ent);
    let S = r.minimo;
    if (p.id !== "impossivel" && r.nFalta > 0) {
      const proximo = Math.max(r.minimo, anterior + 1);
      S = r.nFalta / proximo >= (p.min ?? 1) ? proximo : Math.max(r.minimo, anterior);
    }
    out[p.id] = { ...ent, sugerir: base.sugerir, meta: Math.max(1, S), ...(p.id === "impossivel" ? { frente: true } : {}) };
    anterior = S;
  }
  return out;
}

/** Entrada de um perfil só. Depende dos mais pesados, então calcula todos. */
export function entradaDoPerfil(g: Grade, base: Pick<EntradaPlano, "feitas" | "quero" | "sugerir" | "semTurma" | "cabe">, perfil: PerfilRitmo): EntradaPlano {
  return entradasDosPerfis(g, base)[perfil];
}

/**
 * As outras estruturas do curso, para as sugestões, com o nome do jeito que entra na frase "obrigatória na …". O diurno e o
 * noturno da mesma ênfase são uma só, e o outro turno da estrutura da pessoa não é outra.
 */
export function outrasEstruturas(todas: Estrutura[], atual: Estrutura): ContextoSugestao["outras"] {
  const semTurno = (n: string) => n.replace(/ (diurno|noturno)$/, "");
  const por = new Map<string, Set<string>>();
  for (const e of todas) {
    const n = semTurno(e.nome);
    if (n === semTurno(atual.nome)) continue;
    const s = por.get(n) ?? new Set<string>();
    e.obrigatorias.forEach((o) => s.add(o.code));
    por.set(n, s);
  }
  return [...por].map(([n, s]) => ({ nome: n === "Generalista" ? "estrutura generalista" : `ênfase em ${n}`, obrigatorias: [...s] }));
}

export interface Vaga {
  code: string; // código real ou "OPT-n" para optativa a escolher
  name: string;
  ch: number;
  motivo: "obrigatoria" | "quero" | "requisito" | "livre" | "sugerida";
  requisitoDe?: string; // quando entrou só por ser pré-requisito de outra
  porque?: string[]; // sugerida: os motivos, do mais forte ao mais fraco
  alternativas?: { code: string; porque: string[] }[]; // sugerida: as próximas melhores, que também cabem ali
}

export interface Plano {
  semestres: Vaga[][];
  /** menor número de semestres possível com este teto de carga horária */
  minimo: number;
  /** cadeia de pré-requisitos mais longa entre o que falta (o que trava o mínimo) */
  cadeiaCritica: string[];
  metaPossivel: boolean;
  chFalta: number;
  nFalta: number; // matérias que faltam (vaga de optativa conta como uma)
  chOptFalta: number; // optativas que faltam além das marcadas, cobertas por "optativa a escolher"
  semRequisito: { code: string; falta: string }[]; // marcadas que dependem de algo fora da grade
  porChoque: string[]; // caberiam no próximo semestre, mas batem com as que entraram antes em todas as turmas
  avisos: string[];
}

const OPT_LIVRE_CH = 60;
/** Aviso de quando nada do que falta tem turma no próximo semestre: aí o plano sai como se todas tivessem. */
export const NADA_COM_TURMA = "Nenhuma matéria que falta tem turma no próximo semestre, então o plano não levou as turmas em conta.";

/** Conjunto do que falta cursar, com pré-requisitos de optativas puxados para dentro. */
export function oQueFalta(g: Grade, ent: Pick<EntradaPlano, "feitas" | "quero">) {
  const feitas = new Set(ent.feitas);
  const alvo = new Map<string, Vaga>();
  for (const it of g.itens.values()) if (it.obrigatoria && !feitas.has(it.code)) alvo.set(it.code, { code: it.code, name: it.name, ch: it.ch, motivo: "obrigatoria" });
  for (const c of ent.quero) {
    const it = g.itens.get(c);
    if (it && !feitas.has(c) && !alvo.has(c)) alvo.set(c, { code: c, name: it.name, ch: it.ch, motivo: "quero" });
  }
  const semRequisito: { code: string; falta: string }[] = [];
  // puxa pré e correquisitos que faltam, até parar de mudar
  for (let mudou = true; mudou; ) {
    mudou = false;
    for (const v of [...alvo.values()]) {
      const it = g.itens.get(v.code)!;
      for (const e of [it.pre, it.co]) {
        const r = precisa(e, (c) => feitas.has(c) || alvo.has(c), (c) => g.itens.has(c));
        if (!r) {
          if (!semRequisito.some((s) => s.code === v.code)) semRequisito.push({ code: v.code, falta: exprTexto(e) });
          continue;
        }
        for (const c of r) {
          const x = g.itens.get(c)!;
          alvo.set(c, { code: c, name: x.name, ch: x.ch, motivo: "requisito", requisitoDe: v.code });
          mudou = true;
        }
      }
    }
  }
  // o que depende de algo fora da grade não entra no plano
  for (const s of semRequisito) alvo.delete(s.code);
  return { alvo, semRequisito, feitas };
}

function deps(g: Grade, code: string, feitas: Set<string>, alvo: Map<string, Vaga>, e: "pre" | "co"): string[] {
  const it = g.itens.get(code);
  if (!it) return [];
  const r = precisa(it[e], (c) => feitas.has(c), (c) => alvo.has(c));
  return r ? [...r] : [];
}

export function planejar(g: Grade, ent: EntradaPlano): Plano {
  const { alvo, semRequisito, feitas } = oQueFalta(g, ent);
  const avisos: string[] = [];

  // optativas: quanto falta para o mínimo da estrutura, depois do que já foi feito e do que foi marcado
  const chOpt = (codes: Iterable<string>) => [...codes].reduce((a, c) => a + (g.itens.get(c) && !g.itens.get(c)!.obrigatoria ? g.itens.get(c)!.ch : 0), 0);
  const chOptFalta = Math.max(0, g.estrutura.chOptMin - chOpt(feitas) - chOpt([...alvo.values()].filter((v) => v.motivo !== "obrigatoria").map((v) => v.code)));
  for (let i = 0; i * OPT_LIVRE_CH < chOptFalta; i++) {
    const code = `OPT-${i + 1}`;
    alvo.set(code, { code, name: "Optativa a escolher", ch: Math.min(OPT_LIVRE_CH, chOptFalta - i * OPT_LIVRE_CH), motivo: "livre" });
  }

  const pre = new Map<string, string[]>();
  const co = new Map<string, string[]>();
  for (const c of alvo.keys()) {
    pre.set(c, deps(g, c, feitas, alvo, "pre"));
    co.set(c, deps(g, c, feitas, alvo, "co"));
  }

  // altura: quantos semestres, contando o dele, a cadeia de pré-requisitos que começa nele ainda precisa.
  // Correquisito tem de vir no mesmo semestre ou antes, então herda a altura de quem o pede (sem
  // recursão: correquisito mútuo, como Engenharia de Software e Banco de Dados, é permitido).
  const dependentes = new Map<string, string[]>();
  for (const [c, ds] of pre) for (const d of ds) dependentes.set(d, [...(dependentes.get(d) ?? []), c]);
  const hPreMemo = new Map<string, number>();
  const hPre = (c: string, pilha = new Set<string>()): number => {
    if (hPreMemo.has(c)) return hPreMemo.get(c)!;
    if (pilha.has(c)) throw new Error(`ciclo de pré-requisito em ${c}`);
    pilha.add(c);
    const filhos = dependentes.get(c) ?? [];
    const h = 1 + (filhos.length ? Math.max(...filhos.map((f) => hPre(f, pilha))) : 0);
    pilha.delete(c);
    hPreMemo.set(c, h);
    return h;
  };
  const alturaMemo = new Map<string, number>();
  for (const c of alvo.keys()) alturaMemo.set(c, hPre(c));
  for (const [x, cs] of co) for (const c of cs) if (alturaMemo.has(c)) alturaMemo.set(c, Math.max(alturaMemo.get(c)!, hPre(x)));
  const altura = (c: string) => alturaMemo.get(c)!;

  const chMax = Math.max(ent.chMax, Math.max(0, ...[...alvo.values()].map((v) => v.ch)));
  if (chMax > ent.chMax) avisos.push(`Uma matéria sozinha passa do teto de ${ent.chMax} h; o teto foi subido para ${chMax} h.`);

  const nivel = (c: string) => g.itens.get(c)?.nivel ?? 99;
  const ordem = (a: string, b: string) =>
    altura(b) - altura(a) || nivel(a) - nivel(b) || prioridadeMotivo(alvo.get(a)!) - prioridadeMotivo(alvo.get(b)!) || a.localeCompare(b);
  const maxN = ent.maxMaterias && ent.maxMaterias > 0 ? ent.maxMaterias : Infinity;

  const semTurma = new Set(ent.semTurma ?? []); // só entram do 2º semestre em diante

  const choques = new Map<Vaga[][], string[]>(); // por plano montado: quem ficou de fora do próximo semestre só pelo horário
  const encher = (meta: number | null): Vaga[][] => {
    const porChoque = new Set<string>();
    const feito = new Set<string>(); // agendado em semestre anterior
    const sems: Vaga[][] = [];
    const resta = () => [...alvo.keys()].filter((c) => !feito.has(c));
    for (let s = 0; resta().length && s < 40; s++) {
      const faltam = resta();
      const chResta = faltam.reduce((a, c) => a + alvo.get(c)!.ch, 0);
      const semRest = meta === null ? Infinity : Math.max(1, meta - s);
      const alvoCh = meta === null ? chMax : Math.min(chMax, Math.ceil(chResta / semRest));
      const alvoN = meta === null ? maxN : Math.min(maxN, Math.ceil(faltam.length / semRest));
      const pronto = (c: string) => (s > 0 || !semTurma.has(c)) && pre.get(c)!.every((d) => feito.has(d));
      const agora = new Set<string>();
      let ch = 0;
      const tenta = (c: string, forcar: boolean): boolean => {
        if (agora.has(c) || feito.has(c) || !pronto(c)) return agora.has(c);
        // correquisitos entram junto, se ainda não foram
        const pacote = [c, ...co.get(c)!.filter((d) => !feito.has(d) && !agora.has(d))];
        if (pacote.some((d) => !pronto(d) || co.get(d)!.some((x) => x !== c && !feito.has(x) && !agora.has(x) && !pacote.includes(x)))) return false;
        const soma = pacote.reduce((a, d) => a + alvo.get(d)!.ch, 0);
        if (ch + soma > chMax) return false;
        if (agora.size + pacote.length > maxN) return false; // teto de matérias do perfil vale até para o caminho crítico
        if (!forcar && (ch >= alvoCh || agora.size >= alvoN)) return false;
        if (s === 0 && ent.cabe && !ent.cabe([...agora, ...pacote])) {
          porChoque.add(c);
          return false;
        }
        pacote.forEach((d) => agora.add(d));
        ch += soma;
        return true;
      };
      const cands = faltam.filter(pronto).sort(ordem);
      // primeiro o que está no caminho crítico (sem ele a meta escapa), depois enche até a carga alvo
      for (const c of cands) if (meta !== null && altura(c) >= semRest) tenta(c, true);
      for (const c of cands) tenta(c, false);
      if (agora.size === 0 && s === 0 && semTurma.size) {
        semTurma.clear();
        avisos.push(NADA_COM_TURMA);
        s = -1;
        continue;
      }
      if (agora.size === 0) {
        // nada coube: algo com correquisito impossível, ou teto baixo demais
        avisos.push(`Não consegui encaixar: ${faltam.join(", ")}.`);
        break;
      }
      const sem = [...agora].sort(ordem).map((c) => alvo.get(c)!);
      sems.push(sem);
      agora.forEach((c) => feito.add(c));
    }
    choques.set(sems, [...porChoque]);
    return sems;
  };

  const rapido = encher(null);
  const minimo = rapido.length;
  const meta = Math.max(1, Math.round(ent.meta));
  const metaPossivel = meta >= minimo;
  const semestres = ent.frente ? rapido : metaPossivel ? encher(meta) : rapido;
  // se a meta folgada acabou passando dela (greedy), fica com o mais rápido
  const final = semestres.length > Math.max(meta, minimo) ? rapido : semestres;

  // cadeia crítica: segue sempre o dependente mais alto
  const cadeiaCritica: string[] = [];
  let atual = [...alvo.keys()].filter((c) => pre.get(c)!.length === 0).sort((a, b) => altura(b) - altura(a))[0];
  while (atual) {
    cadeiaCritica.push(atual);
    atual = (dependentes.get(atual) ?? []).sort((a, b) => altura(b) - altura(a))[0];
  }

  let semFinal = final;
  if (ent.sugerir && chOptFalta > 0) semFinal = preencherVagas(g, ent, final, feitas, chOptFalta, chMax, semTurma);
  // o que não coube em semestre nenhum continua contando no que falta
  const noPlano = new Set(final.flat().map((v) => v.code));
  const naoCoube = [...alvo.values()].filter((v) => !noPlano.has(v.code));
  const tudo = [...semFinal.flat(), ...naoCoube];
  const chFalta = tudo.reduce((a, v) => a + v.ch, 0);
  const nFalta = tudo.length;
  return { semestres: semFinal, minimo, cadeiaCritica, metaPossivel, chFalta, nFalta, chOptFalta, semRequisito, porChoque: choques.get(final) ?? [], avisos };
}

// ---------------------------------------------------------------------------------------------
// Optativas sugeridas: o que pôr em cada vaga de optativa do plano, e na semana da party (party-optativas.ts)
// ---------------------------------------------------------------------------------------------

/** O que as sugestões sabem da pessoa: as médias das linhas dos índices, ou do histórico, e as outras estruturas do curso. */
export function contextoDasLinhas(linhas: { code: string; nome: string; nota: string; situacao: Situacao }[], todas: Estrutura[], atual: Estrutura): ContextoSugestao {
  const notas: Record<string, number> = {};
  const nomes: Record<string, string> = {};
  for (const l of linhas) {
    if (!l.code || l.situacao !== "aprovado") continue;
    const n = Number(l.nota.replace(",", "."));
    if (l.nota.trim() && Number.isFinite(n)) notas[l.code] = n;
    nomes[l.code] = l.nome;
  }
  return { notas, outras: outrasEstruturas(todas, atual), nomes };
}

const CODIGO_EM = /[A-Z]{3}\d{4}(?:\.\d)?/g;

const mesmas = new WeakMap<Grade, Map<string, string[]>>();

/**
 * O código, os que o SIGAA lista como equivalentes a ele e os de mesmo nome na grade: Programação Avançada existe em dois
 * departamentos sem equivalência cadastrada, e sugerir as duas seria repetir. Fora da grade, só o próprio código.
 */
export function equivalentes(g: Grade, code: string): string[] {
  let t = mesmas.get(g);
  if (!t) {
    const porNome = new Map<string, string[]>();
    for (const it of g.itens.values()) porNome.set(semAcento(it.name), [...(porNome.get(semAcento(it.name)) ?? []), it.code]);
    t = new Map([...g.itens.values()].map((it) => [it.code, [...new Set([it.code, ...(it.equiv?.match(CODIGO_EM) ?? []), ...porNome.get(semAcento(it.name))!])]]));
    mesmas.set(g, t);
  }
  return t.get(code) ?? [code];
}

export interface Candidata {
  code: string;
  pontos: number;
  porque: string[];
}

interface Pessoa {
  escolhidas: Set<string>; // optativas e eletivas que a pessoa pagou, está pagando, se isso conta, ou quer
  area: Map<string, { peso: number; exemplo: string; melhor: number }>; // departamento → peso e a matéria que mais pesa
  // quantas sugestões já saíram de cada departamento e continuando cada matéria: cada nova vale menos, para o plano
  // não virar 16 matérias do mesmo lugar
  jaPorDep: Map<string, number>;
  jaPorFonte: Map<string, number>;
  sugeridas: Set<string>; // escolhidas pelo site, não pela pessoa: continuar uma delas vale metade
}

function pessoaDe(g: Grade, ent: Pick<EntradaPlano, "feitas" | "quero">, ctx: ContextoSugestao): Pessoa {
  const nomes = ctx.nomes ?? {};
  const escolhidas = new Set<string>();
  for (const c of [...ent.feitas, ...ent.quero]) if (g.itens.has(c) && !g.itens.get(c)!.obrigatoria) escolhidas.add(c);
  // linhas do histórico ou da calculadora: optativas desta grade e matérias de fora dela, como as eletivas
  for (const c of Object.keys(ctx.notas)) if (!g.itens.get(c)?.obrigatoria) escolhidas.add(c);
  const area = new Map<string, { peso: number; exemplo: string; melhor: number }>();
  for (const c of escolhidas) {
    const dep = c.slice(0, 3);
    if (dep === "ECT") continue; // a própria escola: ampla demais para dizer a área de alguém
    const n = ctx.notas[c];
    const w = n === undefined ? 0.7 : n / 10; // nota boa pesa mais; sem nota, um peso médio
    const nome = g.itens.get(c)?.name ?? nomes[c] ?? c;
    const a = area.get(dep);
    if (!a) area.set(dep, { peso: w, exemplo: nome, melhor: w });
    else {
      a.peso += w;
      if (w > a.melhor) Object.assign(a, { exemplo: nome, melhor: w });
    }
  }
  return { escolhidas, area, jaPorDep: new Map(), jaPorFonte: new Map(), sugeridas: new Set() };
}

/**
 * Pontos de uma optativa para a pessoa, com os motivos escritos. Do mais forte ao mais fraco:
 * continua uma optativa ou eletiva dela (pré-requisito), é do mesmo departamento das dela (pesado pela nota),
 * é obrigatória em outra estrutura do curso (a ênfase), libera outras optativas, e tem a carga da vaga.
 */
function pontuar(g: Grade, it: Item, p: Pessoa, ctx: ContextoSugestao, chVaga: number): Candidata {
  const nomes = ctx.nomes ?? {};
  let pontos = 0;
  const porque: string[] = [];
  const nome = (c: string) => g.itens.get(c)?.name ?? nomes[c] ?? c;
  // a fonte que mais vale: a de nota maior, e a menos usada por sugestões anteriores
  const continua = [...codigosDe(it.pre)]
    .filter((c) => p.escolhidas.has(c))
    .map((c) => {
      const n = ctx.notas[c];
      return { c, v: 4 * (n === undefined ? 0.85 : 0.5 + n / 20) * 0.5 ** (p.jaPorFonte.get(c) ?? 0) * (p.sugeridas.has(c) ? 0.5 : 1) };
    })
    .sort((x, y) => y.v - x.v);
  if (continua.length) {
    pontos += continua[0].v;
    porque.push(`continua ${nome(continua[0].c)}`);
  }
  const dep = it.code.slice(0, 3);
  const a = dep === "ECT" ? undefined : p.area.get(dep);
  if (a) {
    pontos += 2 * Math.min(a.peso, 1.5) * 0.6 ** (p.jaPorDep.get(dep) ?? 0);
    porque.push(`mesmo departamento de ${a.exemplo}`);
  }
  // vale uma vez, e não por estrutura: com 17 delas, uma matéria comum a dez ênfases passava na frente de tudo o que a pessoa escolheu
  const emOutras = ctx.outras.filter((o) => o.obrigatorias.includes(it.code));
  if (emOutras.length) {
    pontos += 2 + Math.min(emOutras.length - 1, 9) * 0.05;
    porque.push(emOutras.length <= 2 ? emOutras.map((o) => `obrigatória na ${o.nome}`).join(" e ") : `obrigatória em ${emOutras.length} outras estruturas do curso`);
  }
  const libera = (g.libera.get(it.code) ?? []).filter((c) => !g.itens.get(c)!.obrigatoria && !c.includes(".")).length;
  if (libera >= 2) {
    pontos += 0.25 * Math.min(libera, 4);
    porque.push(`libera ${libera} optativas`);
  }
  if (it.ch === chVaga) pontos += 0.1;
  return { code: it.code, pontos, porque };
}

/**
 * Optativas que dá para cursar num semestre, da melhor para a pior para a pessoa. `antes` = feito ou planejado em
 * semestre anterior (pré-requisito), `agora` = planejado no mesmo semestre (correquisito), `ocupados` = códigos
 * e equivalentes de tudo o que já está feito ou no plano. Partes de matéria (código com ponto) ficam de fora.
 */
export function rankearOptativas(
  g: Grade,
  ent: Pick<EntradaPlano, "feitas" | "quero">,
  ctx: ContextoSugestao,
  onde: { antes: Set<string>; agora?: Set<string>; ocupados: Set<string>; chVaga?: number; chMin?: number; chMax?: number },
  pessoa?: Pessoa,
): Candidata[] {
  const p = pessoa ?? pessoaDe(g, ent, ctx);
  const agora = onde.agora ?? new Set<string>();
  const out: Candidata[] = [];
  for (const it of g.itens.values()) {
    if (it.obrigatoria || it.code.includes(".")) continue;
    if (equivalentes(g, it.code).some((c) => onde.ocupados.has(c))) continue;
    if (onde.chMin !== undefined && it.ch < onde.chMin) continue;
    if (onde.chMax !== undefined && it.ch > onde.chMax) continue;
    if (!satisfaz(it.pre, (c) => onde.antes.has(c))) continue;
    if (!satisfaz(it.co, (c) => onde.antes.has(c) || agora.has(c))) continue;
    out.push(pontuar(g, it, p, ctx, onde.chVaga ?? OPT_LIVRE_CH));
  }
  return out.sort((a, b) => b.pontos - a.pontos || a.code.localeCompare(b.code));
}

/** Uma sugestão saiu: a próxima pode continuar esta, com metade do peso, e outra do mesmo lugar vale menos. */
function anotarSugestao(p: Pessoa, it: Item) {
  p.escolhidas.add(it.code);
  p.sugeridas.add(it.code);
  const dep = it.code.slice(0, 3);
  p.jaPorDep.set(dep, (p.jaPorDep.get(dep) ?? 0) + 1);
  for (const c of codigosDe(it.pre)) if (p.escolhidas.has(c)) p.jaPorFonte.set(c, (p.jaPorFonte.get(c) ?? 0) + 1);
}

/**
 * As `n` optativas que mais combinam com a pessoa entre as que ela já pode cursar, uma de cada vez: cada escolhida muda o
 * peso das próximas, para não saírem todas do mesmo lugar. `extra` tira uma (null) ou soma pontos, com o motivo na frente.
 */
export function escolherOptativas(
  g: Grade,
  ent: Pick<EntradaPlano, "feitas" | "quero">,
  ctx: ContextoSugestao,
  onde: Parameters<typeof rankearOptativas>[3],
  n: number,
  extra: (it: Item) => { pontos: number; porque: string[] } | null,
): Candidata[] {
  const pessoa = pessoaDe(g, ent, ctx);
  const ocupados = new Set(onde.ocupados);
  const mais = new Map<string, { pontos: number; porque: string[] }>();
  for (const c of rankearOptativas(g, ent, ctx, onde, pessoa)) {
    const x = extra(g.itens.get(c.code)!);
    if (x) mais.set(c.code, x);
  }
  const out: Candidata[] = [];
  while (out.length < n && mais.size) {
    let melhor: Candidata | null = null;
    for (const [code, x] of mais) {
      const c = pontuar(g, g.itens.get(code)!, pessoa, ctx, onde.chVaga ?? OPT_LIVRE_CH);
      c.pontos += x.pontos;
      c.porque = [...x.porque, ...c.porque];
      if (!melhor || c.pontos > melhor.pontos || (c.pontos === melhor.pontos && c.code < melhor.code)) melhor = c;
    }
    out.push(melhor!);
    const it = g.itens.get(melhor!.code)!;
    anotarSugestao(pessoa, it);
    for (const e of equivalentes(g, it.code)) ocupados.add(e);
    for (const code of [...mais.keys()]) if (equivalentes(g, code).some((e) => ocupados.has(e))) mais.delete(code);
  }
  return out;
}

/** Os códigos e equivalentes de tudo o que já está feito, nas linhas das notas ou no plano. */
export function ocupadosDe(g: Grade, codigos: Iterable<string>): Set<string> {
  const out = new Set<string>();
  for (const c of codigos) for (const e of equivalentes(g, c)) out.add(e);
  return out;
}

/**
 * Troca cada vaga de optativa pela melhor optativa que já dá para cursar naquele semestre. A carga da escolhida
 * cobre pelo menos o que a vaga cobria e cabe no teto do semestre; quando as escolhidas já cobrem o mínimo de
 * optativas, as vagas que sobraram saem. Vaga sem candidata fica como estava.
 */
function preencherVagas(g: Grade, ent: EntradaPlano, semestres: Vaga[][], feitas: Set<string>, chOptFalta: number, chMax: number, semTurma: Set<string>): Vaga[][] {
  const ctx = ent.sugerir!;
  const pessoa = pessoaDe(g, ent, ctx);
  const ocupados = ocupadosDe(g, [...feitas, ...Object.keys(ctx.notas), ...semestres.flat().map((v) => v.code)]);
  const antes = new Set(feitas);
  let resta = chOptFalta;
  const out = semestres.map((s) => [...s]);
  for (const [i, sem] of out.entries()) {
    const agora = new Set(sem.map((v) => v.code));
    for (let k = 0; k < sem.length; k++) {
      const v = sem[k];
      if (v.motivo !== "livre") continue;
      if (resta <= 0) {
        sem.splice(k--, 1);
        continue;
      }
      const chSem = sem.reduce((a, x) => a + x.ch, 0);
      const lista = rankearOptativas(g, ent, ctx, { antes, agora, ocupados, chVaga: v.ch, chMin: Math.min(v.ch, resta), chMax: chMax - (chSem - v.ch) }, pessoa);
      // no próximo semestre, só as que têm turma e não batem com o que já está nele; testa em ordem e para nas 7 primeiras
      const outras = sem.filter((x) => x !== v && x.motivo !== "livre").map((x) => x.code);
      const servem = i > 0 ? lista : primeiras(lista, 7, (x) => !semTurma.has(x.code) && (!ent.cabe || ent.cabe([...outras, x.code])));
      if (!servem.length) continue;
      const [melhor, ...resto] = servem;
      const it = g.itens.get(melhor.code)!;
      sem[k] = {
        code: it.code,
        name: it.name,
        ch: it.ch,
        motivo: "sugerida",
        porque: melhor.porque,
        alternativas: resto.slice(0, 6).map((x) => ({ code: x.code, porque: x.porque })),
      };
      resta -= it.ch;
      agora.add(it.code);
      for (const e of equivalentes(g, it.code)) ocupados.add(e);
      anotarSugestao(pessoa, it);
    }
    for (const v of sem) antes.add(v.code);
  }
  // semestre que ficou vazio sai: o que vinha depois só dependia de semestres anteriores a ele
  return out.filter((s) => s.length > 0);
}

function primeiras<T>(xs: T[], n: number, serve: (x: T) => boolean): T[] {
  const out: T[] = [];
  for (const x of xs) {
    if (out.length === n) break;
    if (serve(x)) out.push(x);
  }
  return out;
}

function prioridadeMotivo(v: Vaga) {
  return { requisito: 0, obrigatoria: 1, quero: 2, livre: 3, sugerida: 3 }[v.motivo];
}

/** Confere um plano: pré-requisito sempre em semestre anterior, correquisito no mesmo ou antes, tetos de horas e de matérias respeitados. */
export function conferirPlano(g: Grade, ent: EntradaPlano, p: Plano): string[] {
  const erros: string[] = [];
  const feitas = new Set(ent.feitas);
  const quando = new Map<string, number>();
  p.semestres.forEach((s, i) => s.forEach((v) => quando.set(v.code, i)));
  const ate = (i: number, inclusive: boolean) => (c: string) => feitas.has(c) || (quando.has(c) && (inclusive ? quando.get(c)! <= i : quando.get(c)! < i));
  p.semestres.forEach((s, i) => {
    const ch = s.reduce((a, v) => a + v.ch, 0);
    if (ch > Math.max(ent.chMax, ...s.map((v) => v.ch))) erros.push(`semestre ${i + 1} com ${ch} h, acima do teto`);
    if (ent.maxMaterias && s.length > ent.maxMaterias) erros.push(`semestre ${i + 1} com ${s.length} matérias, acima do teto de ${ent.maxMaterias}`);
    for (const v of s) {
      const it = g.itens.get(v.code);
      if (!it) continue;
      if (!satisfaz(it.pre, ate(i, false))) erros.push(`${v.code} no semestre ${i + 1} sem o pré-requisito ${exprTexto(it.pre)}`);
      if (!satisfaz(it.co, ate(i, true))) erros.push(`${v.code} no semestre ${i + 1} sem o correquisito ${exprTexto(it.co)}`);
    }
  });
  if (!p.avisos.includes(NADA_COM_TURMA))
    for (const v of p.semestres[0] ?? []) if (ent.semTurma?.includes(v.code)) erros.push(`${v.code} no próximo semestre, em que não tem turma`);
  if (ent.cabe && p.semestres[0] && !ent.cabe(p.semestres[0].map((v) => v.code))) erros.push(`o próximo semestre tem choque de horário: ${p.semestres[0].map((v) => v.code).join(", ")}`);
  for (const it of g.itens.values())
    if (it.obrigatoria && !feitas.has(it.code) && !quando.has(it.code) && !p.semRequisito.some((s) => s.code === it.code))
      erros.push(`obrigatória ${it.code} ficou fora do plano`);
  return erros;
}

// ---------------------------------------------------------------------------------------------
// Índices acadêmicos (Resolução nº 016/2023-CONSEPE, Anexo II; vale desde 2024.1)
// ---------------------------------------------------------------------------------------------

export type Situacao = "aprovado" | "reprovado" | "trancado" | "cancelado";

export interface LinhaIndice {
  ch: number;
  nota: number | null; // média final, 0 a 10; null se não for numérica
  situacao: Situacao;
}

export interface Indices {
  mc: number | null;
  ira: number | null; // Res. 227/2009, Anexo III: fora dos regulamentos desde 2014.1, só como referência
  fech: number | null;
  fepl: number | null;
  iea: number | null;
  chAprovada: number;
  chUtilizada: number;
  chPrevista: number;
  // as somas por trás da MC e do IRA, para mostrar a conta
  somaMC: number; // Σ(nota × CH) nas aprovadas com média
  chMC: number; // Σ CH nas aprovadas com média
  somaIRA: number; // Σ(nota × CH) nas aprovadas e reprovadas com média
  chIRA: number;
}

/**
 * MC = Σ(nᵢ·cᵢ)/Σcᵢ nas aprovadas com nota numérica.
 * FECH = CH aprovada / CH em que houve matrícula (aprovadas, reprovadas, trancadas e canceladas).
 * FEPL = CH acumulada / (P · CHM/DP).
 * IEA = MC · FECH · FEPL.
 * IRA = Σ(nᵢ·cᵢ)/Σcᵢ nas aprovadas E nas reprovadas, por nota ou por falta, com nota numérica. Vem da
 * Res. 227/2009-CONSEPE, art. 115 e Anexo III; a 171/2013 tirou o IRA dos índices a partir de 2014.1 e a 016/2023
 * também não o tem. Trancadas e canceladas ficam de fora, como na 227/2009.
 * Aproveitadas, dispensadas e cursadas antes do início do curso ficam de fora: não as inclua.
 */
export function indices(linhas: LinhaIndice[], P: number, CHM: number, DP: number): Indices {
  const ok = linhas.filter((l) => Number.isFinite(l.ch) && l.ch > 0);
  const aprov = ok.filter((l) => l.situacao === "aprovado");
  const comNota = aprov.filter((l) => l.nota !== null && Number.isFinite(l.nota));
  const chNota = comNota.reduce((a, l) => a + l.ch, 0);
  const somaMC = comNota.reduce((a, l) => a + l.nota! * l.ch, 0);
  const mc = chNota ? somaMC / chNota : null;
  const concluidas = ok.filter((l) => (l.situacao === "aprovado" || l.situacao === "reprovado") && l.nota !== null && Number.isFinite(l.nota));
  const chConcl = concluidas.reduce((a, l) => a + l.ch, 0);
  const somaIRA = concluidas.reduce((a, l) => a + l.nota! * l.ch, 0);
  const ira = chConcl ? somaIRA / chConcl : null;
  const chAprovada = aprov.reduce((a, l) => a + l.ch, 0);
  const chUtilizada = ok.reduce((a, l) => a + l.ch, 0);
  const fech = chUtilizada ? chAprovada / chUtilizada : null;
  const chPrevista = P > 0 && DP > 0 ? (P * CHM) / DP : 0;
  const fepl = chPrevista ? chAprovada / chPrevista : null;
  const iea = mc !== null && fech !== null && fepl !== null ? mc * fech * fepl : null;
  return { mc, ira, fech, fepl, iea, chAprovada, chUtilizada, chPrevista, somaMC, chMC: chNota, somaIRA, chIRA: chConcl };
}

// ---------------------------------------------------------------------------------------------
// Períodos (o P do FEPL), contados pelas matérias
// ---------------------------------------------------------------------------------------------

export const PERIODO_RE = /^\d{4}\.[12]$/;

/** Semestre letivo da UFRN numa data: fevereiro a julho é .1, agosto a dezembro é .2, e janeiro ainda é o .2 do ano anterior. */
export function semestreDe(d: Date): string {
  const m = d.getMonth() + 1;
  if (m === 1) return `${d.getFullYear() - 1}.2`;
  return `${d.getFullYear()}.${m <= 7 ? 1 : 2}`;
}

export function semestreAnterior(p: string): string {
  const [a, s] = p.split(".").map(Number);
  return s === 2 ? `${a}.1` : `${a - 1}.2`;
}

/**
 * P contado pelas matérias: cada período distinto em que há matrícula (aprovada, reprovada, trancada ou cancelada) conta 1.
 * O semestre atual só entra com `contarAtual`, e aí entra mesmo sem nenhuma matéria lançada nele ainda.
 * Períodos fora do formato AAAA.S são ignorados.
 */
export function contarPeriodos(periodos: (string | undefined)[], atual: string | null, contarAtual: boolean): string[] {
  const set = new Set(periodos.filter((p): p is string => !!p && PERIODO_RE.test(p) && (contarAtual || p !== atual) && (!atual || p <= atual)));
  if (contarAtual && atual) set.add(atual);
  return [...set].sort();
}
