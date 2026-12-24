// Arquivo de progresso: o que sai em "Salvar" e entra em "Carregar" na página /progresso.
// Funções puras, sem tocar no localStorage, para o teste conseguir chamar direto.
import type { Card, State } from "./progress";
import type { GradeState } from "./grade-store";
import { ehEstrutura } from "../content/grade/tipos.ts";
import { limparPreferidos } from "./docentes.ts";

export const APP = "estudos-ect";
export const VERSAO = 1;
/**
 * Tetos do arquivo que chega. O navegador guarda uns 5 milhões de letras por site; um progresso com tudo respondido e
 * todos os códigos Lua salvos fica abaixo de 300 mil.
 */
export const TETO = { texto: 5_000_000, registros: 20_000, chave: 200, codigos: 500, codigo: 100_000, linhas: 500 };

/** Código salvo de cada problema do Lua Lab (chave `lua:<id>` no localStorage). */
export type LuaSalvo = Record<string, { mode?: string; placed?: number[]; code?: string }>;

export interface ArquivoProgresso {
  app: typeof APP;
  versao: number;
  salvoEm: string; // ISO 8601
  progresso: State;
  lua: LuaSalvo;
  grade?: GradeState; // marcas, plano e índices da página /grade (arquivos antigos não têm)
}

export function montarArquivo(progresso: State, lua: LuaSalvo, grade?: GradeState, agora = new Date()): ArquivoProgresso {
  return { app: APP, versao: VERSAO, salvoEm: agora.toISOString(), progresso, lua, ...(grade ? { grade } : {}) };
}

const obj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v);
const texto = (v: unknown, max: number): v is string => typeof v === "string" && v.length <= max;

/** Só os registros com o formato certo passam; o resto é descartado e contado. */
function filtra<T>(v: unknown, ok: (x: unknown) => x is T, descartados: { n: number }, max = TETO.registros): Record<string, T> {
  const out: Record<string, T> = {};
  if (!obj(v)) return out;
  let n = 0;
  for (const [k, x] of Object.entries(v)) {
    // nome que todo objeto já tem (`__proto__`, `constructor`) não é id de nada daqui e trocaria o protótipo do resultado
    if (k in Object.prototype || k.length > TETO.chave || !ok(x) || n >= max) descartados.n++;
    else {
      out[k] = x;
      n++;
    }
  }
  return out;
}

const isCard = (x: unknown): x is Card =>
  obj(x) && num(x.box) && (x.box as number) >= 0 && (x.box as number) <= 5 && num(x.due) && num(x.seen) && num(x.right) && (x.right as number) <= (x.seen as number);
const isNum = (x: unknown): x is number => num(x);
const isLua = (x: unknown): x is LuaSalvo[string] =>
  obj(x) && (x.code === undefined || texto(x.code, TETO.codigo)) && (x.placed === undefined || (Array.isArray(x.placed) && x.placed.length <= 200 && x.placed.every(Number.isInteger)));

export type Leitura = { ok: true; arquivo: ArquivoProgresso; descartados: number } | { ok: false; erro: string };

/** Lê o texto de um arquivo salvo. Erros dizem o que está errado, sem jargão. */
export function lerArquivo(conteudo: string): Leitura {
  if (conteudo.length > TETO.texto) return { ok: false, erro: "Este arquivo é grande demais para ser um progresso do site." };
  let d: unknown;
  try {
    d = JSON.parse(conteudo);
  } catch {
    return { ok: false, erro: "O texto não é um arquivo de progresso: ele precisa começar com { e ter sido gerado em Salvar." };
  }
  if (!obj(d) || d.app !== APP) return { ok: false, erro: "Este arquivo não é deste site." };
  if (!num(d.versao) || (d.versao as number) > VERSAO) return { ok: false, erro: "Este arquivo foi salvo por uma versão mais nova do site. Recarregue a página e tente de novo." };
  if (!obj(d.progresso)) return { ok: false, erro: "O arquivo está incompleto: falta o progresso." };
  const p = d.progresso;
  const descartados = { n: 0 };
  const progresso: State = {
    cards: filtra(p.cards, isCard, descartados),
    solved: filtra(p.solved, isNum, descartados),
    quizBest: filtra(p.quizBest, (x): x is number => num(x) && (x as number) >= 0 && (x as number) <= 1, descartados),
    visited: filtra(p.visited, isNum, descartados),
    // arquivos antigos não têm leitura: o campo só entra quando existe, para a ida e volta devolver o mesmo objeto
    ...(p.leitura === undefined ? {} : { leitura: filtra(p.leitura, (x): x is number => num(x) && (x as number) >= 0, descartados) }),
  };
  const lua = filtra(d.lua, isLua, descartados, TETO.codigos);
  const grade = d.grade === undefined ? undefined : lerGrade(d.grade, descartados);
  return {
    ok: true,
    arquivo: { app: APP, versao: VERSAO, salvoEm: typeof d.salvoEm === "string" ? d.salvoEm : "", progresso, lua, ...(grade ? { grade } : {}) },
    descartados: descartados.n,
  };
}

const SITUACOES = ["aprovado", "reprovado", "trancado", "cancelado"];
const PERFIS_IDS = ["impossivel", "semvida", "adequado", "trabalho", "eterno", "personalizado"] as const;
const inteiro = (v: unknown, min: number, max: number, padrao: number) => (num(v) && Number.isInteger(v) && (v as number) >= min && (v as number) <= max ? (v as number) : padrao);

/** Grade salva: marca estranha e linha com formato errado são descartadas; o resto passa. */
function lerGrade(v: unknown, descartados: { n: number }): GradeState | undefined {
  if (!obj(v)) {
    descartados.n++;
    return undefined;
  }
  const marcas = filtra(v.marcas, (x): x is "feita" | "cursando" | "quero" => x === "feita" || x === "cursando" || x === "quero", descartados);
  const linhas: GradeState["linhas"] = [];
  if (Array.isArray(v.linhas))
    for (const l of v.linhas) {
      if (linhas.length < TETO.linhas && obj(l) && texto(l.id, 80) && texto(l.code, 40) && texto(l.nome, 300) && num(l.ch) && texto(l.nota, 20) && SITUACOES.includes(l.situacao as string) && (l.periodo === undefined || texto(l.periodo, 20)))
        linhas.push({ id: l.id, code: l.code, nome: l.nome, ch: l.ch as number, nota: l.nota, situacao: l.situacao as GradeState["linhas"][number]["situacao"], ...(typeof l.periodo === "string" ? { periodo: l.periodo } : {}) });
      else descartados.n++;
    }
  const professores = limparPreferidos(v.professores);
  return {
    estrutura: ehEstrutura(v.estrutura) ? v.estrutura : "generalista",
    marcas,
    meta: inteiro(v.meta, 1, 14, 4),
    chMax: inteiro(v.chMax, 0, 1000, 0),
    periodos: inteiro(v.periodos, 0, 20, 0),
    // arquivo de antes do P automático: quem tinha P digitado e linha sem período continua com o P à mão
    pManual: typeof v.pManual === "boolean" ? v.pManual : inteiro(v.periodos, 0, 20, 0) > 0 && linhas.some((l) => !l.periodo),
    contarAtual: v.contarAtual === true,
    contarCursando: v.contarCursando !== false,
    // arquivo de antes dos perfis: personalizado, para manter a meta e o teto escolhidos
    perfil: (PERFIS_IDS as readonly string[]).includes(v.perfil as string) ? (v.perfil as GradeState["perfil"]) : "personalizado",
    linhas,
    ...(professores.length ? { professores } : {}),
    ...(v.comecou === true ? { comecou: true } : {}),
  };
}

const gradeVaziaDe = (g?: GradeState) => !g || (Object.keys(g.marcas).length === 0 && g.linhas.length === 0 && !g.professores?.length);

/**
 * Junta duas grades: as marcas somam, e vale a mais adiantada: paguei > cursando > quero. Os professores também somam.
 * Estrutura, meta, teto, períodos e as linhas dos índices ficam as deste navegador, a não ser que ele não tenha nada.
 */
export function juntarGrade(a: GradeState | undefined, b: GradeState | undefined): GradeState | undefined {
  if (gradeVaziaDe(a)) return b ?? a;
  if (gradeVaziaDe(b)) return a;
  const ordem = { quero: 0, cursando: 1, feita: 2 } as const;
  const marcas = { ...b!.marcas };
  for (const [k, m] of Object.entries(a!.marcas)) if (!marcas[k] || ordem[m] >= ordem[marcas[k]]) marcas[k] = m;
  const professores = limparPreferidos([...(a!.professores ?? []), ...(b!.professores ?? [])]);
  return { ...a!, marcas, linhas: a!.linhas.length ? a!.linhas : b!.linhas, ...(professores.length ? { professores } : {}) };
}

/**
 * Junta dois progressos sem perder nada:
 * - questão: fica o registro de quem a respondeu mais vezes (empate: o que volta mais tarde);
 * - quiz: a melhor nota; problema resolvido e tópico visitado: a data mais antiga;
 * - leitura: o maior tempo já contado em cada tópico.
 */
export function juntar(a: State, b: State): State {
  const cards = { ...a.cards };
  for (const [id, c] of Object.entries(b.cards)) {
    const x = cards[id];
    if (!x || c.seen > x.seen || (c.seen === x.seen && c.due > x.due)) cards[id] = c;
  }
  const menor = (r1: Record<string, number>, r2: Record<string, number>) => {
    const out = { ...r1 };
    for (const [k, v] of Object.entries(r2)) out[k] = k in out ? Math.min(out[k], v) : v;
    return out;
  };
  const quizBest = { ...a.quizBest };
  for (const [k, v] of Object.entries(b.quizBest)) quizBest[k] = Math.max(quizBest[k] ?? 0, v);
  const leitura = { ...a.leitura };
  for (const [k, v] of Object.entries(b.leitura ?? {})) leitura[k] = Math.max(leitura[k] ?? 0, v);
  return { cards, solved: menor(a.solved, b.solved), quizBest, visited: menor(a.visited, b.visited), ...(a.leitura || b.leitura ? { leitura } : {}) };
}

/** Quanto há num progresso, para mostrar antes de salvar ou carregar. */
export function resumo(p: State, lua: LuaSalvo, grade?: GradeState) {
  return {
    materias: grade ? Object.keys(grade.marcas).length : 0,
    questoes: Object.keys(p.cards).length,
    quizzes: Object.keys(p.quizBest).length,
    problemas: Object.keys(p.solved).length,
    topicos: Object.keys(p.visited).length,
    codigos: Object.values(lua).filter((l) => (l.code ?? "").trim() || (l.placed ?? []).length).length,
  };
}
