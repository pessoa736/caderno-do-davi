// Regras e mensagens do jogo da party, em funções puras (o `npm test` chama direto, imports relativos com .ts).
//
// Fases, todas comandadas pelo host (o navegador de quem criou a party):
//   sala      quem tem o convite entra; cada um aparece com apelido e avatar
//   horarios  cada um pinta quando está livre, põe os limites dele, vê as matérias com quem dá cada uma
//             (party-materias.ts) e responde às perguntas sobre as turmas sugeridas (party-perguntas.ts), tudo no
//             navegador dele, que também escolhe as optativas a sugerir (party-optativas.ts); marca Pronto. Enquanto isso
//             o host estima onde cada um deve estar (party-chances.ts) e todos veem a lista
//   votacao   o motor monta a grade de todos e propõe, uma de cada vez, uma turma que dá para pagar junto.
//             Quem está nela vota Bora (pacto: essa turma entra na grade dela) ou Passo (não paga essa matéria agora).
//             A cada voto fechado o motor roda de novo com os pactos e os vetos, e vem a próxima proposta.
//   semana    a semana final de cada um, com quem está junto em cada aula
// O host é a autoridade: só ele muda a fase, conta os votos e roda o motor. Os outros só aceitam estado vindo dele.
import type { Bloco, Periodo } from "./horario.ts";
import { descreverHorario, lerCodigo, ordemBloco } from "./horario.ts";
import { limparPreferidos } from "./docentes.ts";
import { limparAjustes, type Ajustes } from "./party-ajustes.ts";
import type { ChancesDe } from "./party-chances.ts";
import { montarParty, type Contexto, type PerfilParty, type ResultadoParty, type TurmaJunta } from "./party.ts";

export const PROTO = 1;
export const NOME_MAX = 32;
export const LIMITE_JOGADORES = 20; // não é regra do jogo: com mais gente o motor demora demais num celular
export const MAX_PROPOSTAS = 12;

export const AVATARES = ["🦊", "🐸", "🐙", "🦉", "🐼", "🐯", "🦄", "🐢", "🐝", "🐳", "🦖", "👾", "🐧", "🦆", "🐌", "🦀"];
export const EMOJIS_PARTY = ["🎉", "📚", "🧪", "⚙️", "🧮", "🌙", "☕", "🔥", "🎮", "🚀"];
export const REACOES = ["🔥", "😂", "😭", "🤝", "👀", "💀", "🙏", "🎉"];
export const N_CORES = 8;

export type Fase = "sala" | "horarios" | "votacao" | "semana";
export interface Avatar {
  e: string; // emoji de AVATARES
  c: number; // índice da cor, 0–7
}

export interface JogadorPub {
  id: string;
  apelido: string;
  avatar: Avatar;
  estrutura: string; // nome da estrutura, para mostrar
  pagas: number;
  host: boolean;
  pronto: boolean;
  livres: number; // quantas aulas da semana a pessoa marcou como livres
  chMax: number;
}

export interface PropostaPub {
  n: number; // número da proposta na party (1, 2, …)
  code: string;
  name: string;
  turma: string;
  horario: string;
  blocos: Bloco[];
  quem: string[]; // apelidos que votam
  ja: string[]; // apelidos que já têm pacto nessa turma
  votos: Record<string, boolean>; // apelido → Bora?
  fim: null | { fechou: boolean; sim: string[]; nao: string[] };
}

export interface PactoPub {
  code: string;
  name: string;
  turma: string;
  horario: string;
  quem: string[];
}

export interface EscolhaPub {
  code: string;
  name: string;
  turma: string;
  blocos: Bloco[];
  horario: string;
  ch: number;
  juntos: string[];
  sugerida?: true; // optativa que o site pôs, sem a pessoa pedir
}

export interface PessoaSemana {
  apelido: string;
  escolhas: EscolhaPub[];
  ch: number;
  chMax: number;
  diasLivres: string[];
  avisos: string[];
}

export interface SemanaPub {
  pessoas: PessoaSemana[];
  juntas: { code: string; name: string; turma: string; horario: string; quem: string[]; fora: { apelido: string; porque: string }[] }[];
}

export interface EstadoPub {
  v: number;
  ver: number;
  sala: string;
  nome: string;
  emoji: string;
  publica: boolean;
  comSenha: boolean;
  semestre: string;
  fase: Fase;
  hostId: string;
  jogadores: JogadorPub[];
  pensando: boolean;
  proposta: PropostaPub | null;
  pactos: PactoPub[];
  passes: { apelido: string; name: string }[];
  semana: SemanaPub | null;
  chances?: ChancesDe[]; // só na fase 1; quem ainda está sendo calculado não aparece. Ausente = host de uma versão antiga
}

export interface Anuncio {
  v: number;
  sala: string;
  host: string; // peerId do host dentro da sala da party
  nome: string;
  emoji: string;
  comSenha: boolean;
  jogadores: number;
  fase: Fase;
  seq: number;
}

export type MsgCliente =
  | { t: "entrar"; v: number; perfil: string; avatar: Avatar }
  | { t: "livre"; b: string; h: number; pronto: boolean; j?: Ajustes; p?: string[] }
  | { t: "voto"; n: number; sim: boolean };
export type MsgHost = { t: "estado"; s: EstadoPub } | { t: "recusado"; motivo: string } | { t: "fim"; motivo: string } | { t: "pulso" };
export type MsgReacao = { t: "reacao"; e: string };
export type MsgLobby = { t: "anuncio"; a: Anuncio } | { t: "retirar"; sala: string };

// ---------------------------------------------------------------- validação do que chega pela rede

const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const str = (x: unknown, max: number): x is string => typeof x === "string" && x.length <= max;
const int = (x: unknown, min: number, max: number): x is number => Number.isInteger(x) && (x as number) >= min && (x as number) <= max;
const FASES: Fase[] = ["sala", "horarios", "votacao", "semana"];

/** Tira quebra de linha, caractere de controle, caractere invisível, pilha de acentos e espaço sobrando. */
export const limparTexto = (s: string, max: number) =>
  s
    .slice(0, 20 * max) // corta antes de limpar: o texto vem de fora e pode ser enorme
    .replace(/[\s\u0000-\u001f\u007f-\u009f]+/g, " ") // quebra de linha e tab viram espaço
    // invisíveis e troca de direção do texto somem; os quatro do fim ocupam espaço mas não têm desenho, e dariam um apelido em branco
    .replace(/[\u00ad\u034f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\u{e0000}-\u{e007f}\u115f\u1160\u2800\u3164\uffa0]/gu, "")
    .replace(/(\p{M}{3})\p{M}+/gu, "$1") // acento empilhado, que invade as linhas de cima e de baixo
    .trim()
    .slice(0, max)
    .replace(/[\ud800-\udbff]$/, "") // metade de um emoji cortado no fim
    .trim();

export const ehAvatar = (x: unknown): x is Avatar => obj(x) && AVATARES.includes(x.e as string) && int(x.c, 0, N_CORES - 1);

export function lerMsgCliente(x: unknown): MsgCliente | null {
  if (!obj(x)) return null;
  if (x.t === "entrar") return int(x.v, 0, 99) && str(x.perfil, 8000) && /^[A-Za-z0-9_-]+$/.test(x.perfil) && ehAvatar(x.avatar) ? { t: "entrar", v: x.v, perfil: x.perfil, avatar: { e: x.avatar.e, c: x.avatar.c } } : null;
  if (x.t === "livre") {
    if (!str(x.b, 400) || !int(x.h, 30, 600) || typeof x.pronto !== "boolean") return null;
    try {
      x.b.split(" ").filter(Boolean).forEach(lerCodigo);
    } catch {
      return null;
    }
    return { t: "livre", b: x.b, h: x.h, pronto: x.pronto, ...(x.j === undefined ? {} : { j: limparAjustes(x.j) }), ...(x.p === undefined ? {} : { p: limparPreferidos(x.p) }) };
  }
  if (x.t === "voto") return int(x.n, 1, 999) && typeof x.sim === "boolean" ? { t: "voto", n: x.n, sim: x.sim } : null;
  return null;
}

export function lerReacao(x: unknown): MsgReacao | null {
  return obj(x) && x.t === "reacao" && REACOES.includes(x.e as string) ? { t: "reacao", e: x.e as string } : null;
}

const strs = (x: unknown, n: number, max: number): x is string[] => Array.isArray(x) && x.length <= n && x.every((s) => str(s, max));
const blocosOk = (x: unknown): x is string[] => Array.isArray(x) && x.length <= 120 && x.every((b) => typeof b === "string" && /^[2-7][MTN][1-6]$/.test(b));

const pct = (x: unknown) => int(x, 0, 100);
const chancesOk = (x: unknown): x is ChancesDe[] =>
  Array.isArray(x) &&
  x.length <= LIMITE_JOGADORES + 1 &&
  x.every((c) => obj(c) && str(c.a, 32) && Array.isArray(c.m) && c.m.length <= 60 && c.m.every((m) => Array.isArray(m) && m.length === 3 && str(m[0], 12) && pct(m[1]) && Array.isArray(m[2]) && m[2].length <= 60 && m[2].every((t) => Array.isArray(t) && t.length === 2 && str(t[0], 20) && pct(t[1]))));

function estadoOk(s: unknown): s is EstadoPub {
  if (!obj(s) || s.v !== PROTO || !int(s.ver, 0, 1e9) || !str(s.nome, NOME_MAX) || !str(s.emoji, 8) || !str(s.semestre, 12) || !FASES.includes(s.fase as Fase)) return false;
  if (typeof s.publica !== "boolean" || typeof s.comSenha !== "boolean" || typeof s.pensando !== "boolean" || !str(s.hostId, 128) || !str(s.sala, 64)) return false;
  const js = s.jogadores;
  if (!Array.isArray(js) || js.length > LIMITE_JOGADORES + 1) return false;
  for (const j of js) {
    if (!obj(j) || !str(j.id, 128) || !str(j.apelido, 32) || !ehAvatar(j.avatar) || !str(j.estrutura, 80) || !int(j.pagas, 0, 999)) return false;
    if (typeof j.host !== "boolean" || typeof j.pronto !== "boolean" || !int(j.livres, 0, 200) || !int(j.chMax, 0, 999)) return false;
  }
  const p = s.proposta;
  if (p !== null) {
    if (!obj(p) || !int(p.n, 1, 999) || !str(p.code, 12) || !str(p.name, 200) || !str(p.turma, 20) || !str(p.horario, 300) || !blocosOk(p.blocos)) return false;
    if (!strs(p.quem, 40, 32) || !strs(p.ja, 40, 32) || !obj(p.votos) || Object.values(p.votos).some((v) => typeof v !== "boolean")) return false;
    if (p.fim !== null && (!obj(p.fim) || typeof p.fim.fechou !== "boolean" || !strs(p.fim.sim, 40, 32) || !strs(p.fim.nao, 40, 32))) return false;
  }
  if (!Array.isArray(s.pactos) || s.pactos.length > 200 || !s.pactos.every((x) => obj(x) && str(x.code, 12) && str(x.name, 200) && str(x.turma, 20) && str(x.horario, 300) && strs(x.quem, 40, 32))) return false;
  if (!Array.isArray(s.passes) || s.passes.length > 400 || !s.passes.every((x) => obj(x) && str(x.apelido, 32) && str(x.name, 200))) return false;
  if (s.chances !== undefined && !chancesOk(s.chances)) return false;
  const w = s.semana;
  if (w !== null) {
    if (!obj(w) || !Array.isArray(w.pessoas) || w.pessoas.length > LIMITE_JOGADORES + 1 || !Array.isArray(w.juntas) || w.juntas.length > 200) return false;
    for (const pe of w.pessoas) {
      if (!obj(pe) || !str(pe.apelido, 32) || !int(pe.ch, 0, 9999) || !int(pe.chMax, 0, 999) || !strs(pe.diasLivres, 7, 12) || !strs(pe.avisos, 60, 300)) return false;
      if (!Array.isArray(pe.escolhas) || pe.escolhas.length > 30) return false;
      for (const e of pe.escolhas) if (!obj(e) || !str(e.code, 12) || !str(e.name, 200) || !str(e.turma, 20) || !blocosOk(e.blocos) || !str(e.horario, 300) || !int(e.ch, 0, 999) || !strs(e.juntos, 40, 32) || (e.sugerida !== undefined && e.sugerida !== true)) return false;
    }
    for (const t of w.juntas) {
      if (!obj(t) || !str(t.code, 12) || !str(t.name, 200) || !str(t.turma, 20) || !str(t.horario, 300) || !strs(t.quem, 40, 32)) return false;
      if (!Array.isArray(t.fora) || !t.fora.every((f) => obj(f) && str(f.apelido, 32) && str(f.porque, 300))) return false;
    }
  }
  return true;
}

export function lerMsgHost(x: unknown): MsgHost | null {
  if (!obj(x)) return null;
  if (x.t === "pulso") return { t: "pulso" };
  if (x.t === "recusado" || x.t === "fim") return str(x.motivo, 300) ? { t: x.t, motivo: x.motivo } : null;
  if (x.t === "estado") return estadoOk(x.s) ? { t: "estado", s: x.s } : null;
  return null;
}

export function lerMsgLobby(x: unknown): MsgLobby | null {
  if (!obj(x)) return null;
  if (x.t === "retirar") return str(x.sala, 64) ? { t: "retirar", sala: x.sala } : null;
  if (x.t !== "anuncio" || !obj(x.a)) return null;
  const a = x.a;
  if (a.v !== PROTO || !str(a.sala, 64) || !/^[A-Za-z0-9_-]{16,64}$/.test(a.sala) || !str(a.host, 128) || !str(a.nome, NOME_MAX) || !limparTexto(a.nome, NOME_MAX)) return null;
  if (!EMOJIS_PARTY.includes(a.emoji as string) || typeof a.comSenha !== "boolean" || !int(a.jogadores, 1, 999) || !FASES.includes(a.fase as Fase) || !int(a.seq, 0, 1e9)) return null;
  return { t: "anuncio", a: { v: PROTO, sala: a.sala, host: a.host, nome: limparTexto(a.nome, NOME_MAX), emoji: a.emoji as string, comSenha: a.comSenha, jogadores: a.jogadores, fase: a.fase as Fase, seq: a.seq } };
}

// ---------------------------------------------------------------- convite

/** Convite: `#entrar=<sala>.<host>` e `.s` no fim quando tem senha. O host vai junto para o convidado só aceitar ordens dele. */
export function textoConvite(sala: string, host: string, comSenha: boolean): string {
  return `entrar=${sala}.${host}${comSenha ? ".s" : ""}`;
}

export function lerConvite(texto: string): { sala: string; host: string; comSenha: boolean } | null {
  const m = /entrar=([A-Za-z0-9_-]{16,64})\.([A-Za-z0-9_-]{4,128}?)(\.s)?(?:$|[&\s])/.exec(texto.trim() + " ");
  return m ? { sala: m[1], host: m[2], comSenha: !!m[3] } : null;
}

// ---------------------------------------------------------------- pactos, votos e propostas

export type Pactos = Map<string, Record<string, string>>; // apelido → code → turma
export type Vetos = Map<string, Set<string>>; // apelido → codes

export function comPactos(p: PerfilParty, pactos: Pactos, vetos: Vetos): PerfilParty {
  return { ...p, fixas: { ...(pactos.get(p.apelido) ?? {}) }, vetos: [...(vetos.get(p.apelido) ?? [])] };
}

export const chaveTurma = (t: { code: string; turma: string }) => `${t.code}/${t.turma}`;

const blocosDe = (ps: Periodo[]) => [...new Set(ps.flatMap((p) => p.blocos))];

/**
 * A próxima turma para votar: a primeira junta (das que servem a mais gente) que ainda não foi votada e tem alguém
 * sem pacto nela. Quem já tem pacto nessa turma não vota de novo: aparece como "já topou".
 */
export function proximaProposta(r: ResultadoParty, decididas: Set<string>, pactos: Pactos, n: number, lim: { inicio: string; fim: string } | null): PropostaPub | null {
  for (const t of r.juntas) {
    if (decididas.has(chaveTurma(t))) continue;
    const ja = t.quem.filter((a) => pactos.get(a)?.[t.code] === t.turma);
    const quem = t.quem.filter((a) => !ja.includes(a));
    if (quem.length === 0) continue;
    return { n, code: t.code, name: t.name, turma: t.turma, horario: descreverHorario(t.periodos, lim ?? undefined), blocos: blocosDe(t.periodos), quem, ja, votos: {}, fim: null };
  }
  return null;
}

/** Fecha a votação: quem não votou conta como se não estivesse. Pacto só com 2 ou mais na turma (contando quem já topou). */
export function resolverVotos(p: PropostaPub): NonNullable<PropostaPub["fim"]> {
  const sim = p.quem.filter((a) => p.votos[a] === true); // a comparação com `true` deixa de fora um apelido como "constructor", que todo objeto tem
  const nao = p.quem.filter((a) => p.votos[a] === false);
  return { fechou: sim.length + p.ja.length >= 2, sim, nao };
}

/** Aplica o resultado: Bora vira pacto (se fechou), Passo vira veto da matéria. Devolve pactos e vetos novos. */
export function aplicarVotos(p: PropostaPub, fim: NonNullable<PropostaPub["fim"]>, pactos: Pactos, vetos: Vetos): { pactos: Pactos; vetos: Vetos } {
  const np: Pactos = new Map([...pactos].map(([a, r]) => [a, { ...r }]));
  const nv: Vetos = new Map([...vetos].map(([a, s]) => [a, new Set(s)]));
  if (fim.fechou) for (const a of fim.sim) np.set(a, { ...(np.get(a) ?? {}), [p.code]: p.turma });
  for (const a of fim.nao) {
    nv.set(a, new Set([...(nv.get(a) ?? []), p.code]));
    const r = np.get(a);
    if (r && r[p.code]) delete r[p.code];
  }
  return { pactos: np, vetos: nv };
}

/** Lista de pactos para mostrar: uma linha por turma, com todo mundo que fechou nela. */
export function listarPactos(pactos: Pactos, nomes: Map<string, { name: string; horario: string }>): PactoPub[] {
  const por = new Map<string, PactoPub>();
  for (const [a, r] of pactos)
    for (const [code, turma] of Object.entries(r)) {
      const k = `${code}/${turma}`;
      const info = nomes.get(k);
      const x = por.get(k) ?? { code, name: info?.name ?? code, turma, horario: info?.horario ?? "", quem: [] };
      x.quem.push(a);
      por.set(k, x);
    }
  return [...por.values()].sort((a, b) => b.quem.length - a.quem.length || a.name.localeCompare(b.name, "pt-BR"));
}

/** O resultado do motor no formato que vai pela rede (sem as marcas de ninguém: só o que entrou na grade). */
export function semanaPublica(r: ResultadoParty, perfis: PerfilParty[], lim: { inicio: string; fim: string } | null): SemanaPub {
  const chMax = new Map(perfis.map((p) => [p.apelido, p.chMax]));
  return {
    pessoas: r.pessoas.map((p) => {
      const o = p.opcoes[0];
      return {
        apelido: p.apelido,
        // na ordem da semana: a primeira aula de segunda vem antes
        escolhas: (o?.escolhas ?? [])
          .map((e) => ({ code: e.code, name: e.name, turma: e.turma, blocos: blocosDe(e.periodos).sort(ordemBloco), horario: descreverHorario(e.periodos, lim ?? undefined), ch: e.ch, juntos: e.juntos, ...(e.motivo === "sugerida" ? { sugerida: true as const } : {}) }))
          .sort((a, b) => ordemBloco(a.blocos[0] ?? "9", b.blocos[0] ?? "9") || a.name.localeCompare(b.name, "pt-BR")),
        ch: o?.ch ?? 0,
        chMax: chMax.get(p.apelido) ?? 0,
        diasLivres: o?.diasLivres ?? [],
        avisos: p.avisos.slice(0, 60),
      };
    }),
    juntas: r.juntas.map((t: TurmaJunta) => ({ code: t.code, name: t.name, turma: t.turma, horario: descreverHorario(t.periodos, lim ?? undefined), quem: t.quem, fora: t.fora })),
  };
}

/** Roda o motor com os pactos e vetos de cada um. Os apelidos já chegam únicos (o host garante na entrada). */
export function rodarMotor(ctx: Contexto, perfis: PerfilParty[], pactos: Pactos, vetos: Vetos): ResultadoParty {
  return montarParty(ctx, perfis.map((p) => comPactos(p, pactos, vetos)));
}

/** Apelido que ainda não está na party: "Ana", "Ana 2", "Ana 3"… */
export function apelidoLivre(apelido: string, usados: Iterable<string>): string {
  const u = new Set(usados);
  if (!u.has(apelido)) return apelido;
  for (let i = 2; ; i++) {
    const s = `${apelido.slice(0, 29)} ${i}`;
    if (!u.has(s)) return s;
  }
}

/** Todas as aulas da semana (segunda a sábado, M1–N4), na ordem do SIGAA. */
export const TODAS_AULAS: Bloco[] = ["2", "3", "4", "5", "6", "7"].flatMap((d) => [...["M", "T"].flatMap((t) => [1, 2, 3, 4, 5, 6].map((a) => `${d}${t}${a}`)), ...[1, 2, 3, 4].map((a) => `${d}N${a}`)]);
