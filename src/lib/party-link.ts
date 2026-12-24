// Perfil da party num código curto: é o que o convidado manda ao host quando entra na party (party-sessao.ts).
// O código é o JSON do perfil comprimido (deflate-raw, CompressionStream do próprio navegador) em base64url, e o host
// o confere ao abrir: estrutura conhecida, códigos de matéria e horários no formato certo, teto dentro do normal.
// Leva só apelido, estrutura, marcas, professores preferidos, horários bloqueados e teto de horas: nada de nome real, matrícula nem notas.
// Funções puras (só usam APIs que o node também tem), para o `npm test` chamar direto.
import { ESTRUTURA_IDS, ehEstrutura } from "../content/grade/tipos.ts";
import { limparPreferidos } from "./docentes.ts";
import { GrandeDemais, inflarAte } from "./inflar.ts";
import { limparAjustes, type Ajustes } from "./party-ajustes.ts";
import { lerCodigo } from "./horario.ts";
import { limparTexto } from "./party-jogo.ts";
import { blocosParaCodigo, type MarcaParty, type PerfilParty } from "./party.ts";

const VERSAO = 1;
const CODIGO = /^[A-Z]{3}\d{4}(\.\d)?$/;
export const APELIDO_MAX = 24;
export const CH_MIN = 30;
export const CH_MAX = 600;

interface Compacto {
  v: number;
  a: string; // apelido
  e: number; // índice da estrutura em ESTRUTURA_IDS
  f?: string; // pagas, separadas por espaço
  c?: string; // pagando
  q?: string; // quero
  b?: string; // bloqueios no formato do SIGAA, "2M12 35T34"
  h: number; // teto de horas
  n?: 1; // não contar o que está pagando
  j?: Ajustes; // limites, estilo e respostas às perguntas
  p?: string; // professores preferidos, separados por espaço
}

const b64url = (bytes: Uint8Array) => {
  let s = "";
  for (const x of bytes) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const deB64url = (s: string) => {
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  return Uint8Array.from(b, (ch) => ch.charCodeAt(0));
};

async function comprimir(dados: Uint8Array): Promise<Uint8Array> {
  const r = new Response(new Blob([dados as BlobPart]).stream().pipeThrough(new CompressionStream("deflate-raw")));
  return new Uint8Array(await r.arrayBuffer());
}

/** Limpa o apelido, que aparece na tela dos outros: sem quebra de linha, caractere invisível nem troca de direção, até 24 caracteres. */
export const limparApelido = (s: string) => limparTexto(s, APELIDO_MAX);

export async function codificarPerfil(p: PerfilParty): Promise<string> {
  const por = (m: MarcaParty) =>
    Object.entries(p.marcas)
      .filter(([, x]) => x === m)
      .map(([c]) => c)
      .sort()
      .join(" ");
  const c: Compacto = { v: VERSAO, a: limparApelido(p.apelido), e: ESTRUTURA_IDS.indexOf(p.estrutura), h: Math.round(p.chMax) };
  const f = por("feita");
  const cu = por("cursando");
  const q = por("quero");
  const b = blocosParaCodigo(p.bloqueios);
  if (f) c.f = f;
  if (cu) c.c = cu;
  if (q) c.q = q;
  if (b) c.b = b;
  if (p.contarCursando === false) c.n = 1;
  const profs = limparPreferidos(p.professores);
  if (profs.length) c.p = profs.join(" ");
  const j = limparAjustes(p.ajustes);
  if (Object.keys(j).length) c.j = j;
  const json = new TextEncoder().encode(JSON.stringify(c));
  return b64url(await comprimir(json));
}

export type LeituraPerfil = { ok: true; perfil: PerfilParty } | { ok: false; erro: string };

export async function decodificarPerfil(codigo: string): Promise<LeituraPerfil> {
  let c: Compacto;
  try {
    c = JSON.parse(new TextDecoder().decode(await inflarAte(deB64url(codigo.trim()), "deflate-raw", 40_000)));
  } catch (e) {
    if (e instanceof GrandeDemais) return { ok: false, erro: "código grande demais" };
    return { ok: false, erro: "não é um código de perfil (cortado ao copiar?)" };
  }
  if (!c || typeof c !== "object" || c.v !== VERSAO) return { ok: false, erro: "código de outra versão do site" };
  const apelido = typeof c.a === "string" ? limparApelido(c.a) : "";
  if (!apelido) return { ok: false, erro: "perfil sem apelido" };
  const estrutura = ESTRUTURA_IDS[c.e];
  if (!ehEstrutura(estrutura)) return { ok: false, erro: "estrutura desconhecida" };
  if (typeof c.h !== "number" || !(c.h >= CH_MIN && c.h <= CH_MAX)) return { ok: false, erro: "teto de horas fora do normal" };
  const marcas: Record<string, MarcaParty> = {};
  for (const [campo, m] of [["q", "quero"], ["c", "cursando"], ["f", "feita"]] as const) {
    const v = c[campo];
    if (v === undefined) continue;
    if (typeof v !== "string") return { ok: false, erro: "marcas estranhas" };
    for (const code of v.split(" ").filter(Boolean)) {
      if (!CODIGO.test(code)) return { ok: false, erro: `código de matéria estranho: ${code.slice(0, 12)}` };
      marcas[code] = m; // na mesma ordem de juntar a grade: paguei > pagando > quero
    }
  }
  let bloqueios: string[] = [];
  try {
    bloqueios = typeof c.b === "string" && c.b ? [...new Set(c.b.split(" ").flatMap(lerCodigo))] : [];
  } catch {
    return { ok: false, erro: "horário bloqueado estranho" };
  }
  const perfil: PerfilParty = { apelido, estrutura, marcas, bloqueios, chMax: c.h };
  if (c.n === 1) perfil.contarCursando = false;
  const profs = typeof c.p === "string" ? limparPreferidos(c.p.split(" ")) : [];
  if (profs.length) perfil.professores = profs;
  const j = limparAjustes(c.j);
  if (Object.keys(j).length) perfil.ajustes = j;
  return { ok: true, perfil };
}
