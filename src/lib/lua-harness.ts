// Executa código Lua 5.3 (fengari, VM em JS puro) contra uma lista de casos.
// Arquivo puro (sem alias @/, sem DOM): usado pelo Web Worker do navegador e pelo
// validador `npm test` no node. O fengari é injetado para não acoplar o bundle.
import type { Json } from "../content/types.ts";

export interface LuaCaseResult {
  value?: Json;
  error?: string;
  logs: string[];
}
export interface LuaRun {
  results?: LuaCaseResult[];
  fatal?: string;
}

/**
 * Teto de um texto dentro da VM, em bytes. O relógio de 4 s não protege a memória: `while true do s = s .. s end` passa de
 * 5 GB em menos de 1 s e derruba a aba inteira.
 */
const MAX_TEXTO = 16 * 1024 * 1024;

let vm: unknown = null; // a VM que está rodando; é uma por vez, porque tudo aqui é síncrono

/**
 * Liga o teto na concatenação (`..`), que a VM faz sem passar por nenhuma função Lua. Recebe duas peças internas do
 * fengari: a classe dos valores e a função que lança erro de Lua com o número da linha.
 */
export function limitarTexto(TValue: { prototype: { vslen(): number } }, erroLua: (L: unknown, msg: Uint8Array) => void) {
  const tamanho = TValue.prototype.vslen;
  TValue.prototype.vslen = function () {
    const n = tamanho.call(this);
    if (n > MAX_TEXTO) {
      if (vm) erroLua(vm, new TextEncoder().encode("texto grande demais"));
      throw new RangeError("texto grande demais");
    }
    return n;
  };
}

// Globais auxiliares: sem as bibliotecas que saem da VM, print capturado, serialização Lua → JSON e execução protegida.
// As que saem: no navegador, `package`, `require`, `dofile` e `loadfile` do fengari buscam arquivos pela rede, e
// `package.loadlib` roda JavaScript de qualquer endereço. Um código Lua colado de outra pessoa não precisa de nada disso.
const PRELUDE = String.raw`
for _, nome in ipairs({ "package", "require", "dofile", "loadfile", "io", "debug" }) do _G[nome] = nil end
os = { time = os.time, clock = os.clock, date = os.date, difftime = os.difftime }
do
  local rep = string.rep
  string.rep = function(s, n, sep)
    if (#s + #(sep or "")) * n > ${MAX_TEXTO} then error("texto grande demais", 2) end
    return rep(s, n, sep)
  end
end
__out = {}
print = function(...)
  local t = {}
  for i = 1, select("#", ...) do t[#t + 1] = tostring((select(i, ...))) end
  __out[#__out + 1] = table.concat(t, "\t")
end
io = { write = function(...) __out[#__out + 1] = table.concat({ ... }) end }
local function str(s)
  return '"' .. (s:gsub('[%c"\\]', function(c)
    if c == '"' then return '\\"' elseif c == "\\" then return "\\\\" end
    return string.format("\\u%04x", c:byte())
  end)) .. '"'
end
function __enc(v)
  local t = type(v)
  if v == nil then return "null"
  elseif t == "boolean" then return tostring(v)
  elseif t == "number" then
    if v ~= v or v == math.huge or v == -math.huge then return "null" end
    if math.type(v) == "integer" then return tostring(v) end
    return string.format("%.17g", v)
  elseif t == "string" then return str(v)
  elseif t == "table" then
    local n, count = #v, 0
    for _ in pairs(v) do count = count + 1 end
    local parts = {}
    if count == n then
      for i = 1, n do parts[i] = __enc(v[i]) end
      return "[" .. table.concat(parts, ",") .. "]"
    end
    for k, x in pairs(v) do parts[#parts + 1] = str(tostring(k)) .. ":" .. __enc(x) end
    table.sort(parts)
    return "{" .. table.concat(parts, ",") .. "}"
  end
  return str("<" .. t .. ">")
end
function __run(f)
  __out = {}
  local ok, r = pcall(f)
  if ok then return '{"value":' .. __enc(r) .. ',"logs":' .. __enc(__out) .. "}" end
  return '{"error":' .. __enc(tostring(r)) .. ',"logs":' .. __enc(__out) .. "}"
end
`;

/** JS → literal Lua (arrays viram tabelas 1-indexadas, objetos viram {["k"] = v}). */
export function toLua(v: Json): string {
  if (v === null) return "nil";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : v > 0 ? "math.huge" : "-math.huge";
  if (typeof v === "boolean") return String(v);
  if (typeof v === "string") return JSON.stringify(v);
  if (Array.isArray(v)) return "{" + v.map(toLua).join(", ") + "}";
  return "{" + Object.entries(v).map(([k, x]) => `[${JSON.stringify(k)}] = ${toLua(x)}`).join(", ") + "}";
}

// Tipagem mínima do que usamos do fengari.
interface Fengari {
  lua: {
    LUA_OK: number;
    lua_pcall(L: unknown, a: number, r: number, e: number): number;
    lua_tojsstring(L: unknown, i: number): string;
    lua_settop(L: unknown, i: number): void;
  };
  lauxlib: { luaL_newstate(): unknown; luaL_loadbuffer(L: unknown, s: Uint8Array, sz: number | null, name: Uint8Array): number };
  lualib: { luaL_openlibs(L: unknown): void };
  to_luastring(s: string): Uint8Array;
}

function exec(f: Fengari, L: unknown, src: string, name: string): string | { err: string } {
  const buf = f.to_luastring(src);
  if (f.lauxlib.luaL_loadbuffer(L, buf, null, f.to_luastring(name)) !== f.lua.LUA_OK) return { err: f.lua.lua_tojsstring(L, -1) };
  if (f.lua.lua_pcall(L, 0, 1, 0) !== f.lua.LUA_OK) return { err: f.lua.lua_tojsstring(L, -1) };
  const out = f.lua.lua_tojsstring(L, -1) ?? "";
  f.lua.lua_settop(L, 0);
  return out;
}

export interface SyntaxIssue {
  line: number; // 0 quando o Lua não disse a linha
  msg: string;
}

/** Só compila (luaL_loadbuffer), sem rodar nada: serve para avisar erro de sintaxe enquanto a pessoa digita. */
export function checkSyntax(f: Fengari, code: string): SyntaxIssue | null {
  const L = f.lauxlib.luaL_newstate();
  if (f.lauxlib.luaL_loadbuffer(L, f.to_luastring(code), null, f.to_luastring("=codigo")) === f.lua.LUA_OK) return null;
  const e = f.lua.lua_tojsstring(L, -1) ?? "";
  const m = e.match(/^codigo:(\d+): ([\s\S]*)$/);
  return m ? { line: Number(m[1]), msg: m[2] } : { line: 0, msg: e };
}

const tidy = (e: string) => e.replace(/^\[string "(.*?)"\]:/, "$1:").replace(/^=?codigo:/, "linha ");

export function runLua(f: Fengari, code: string, fnName: string, cases: Json[][]): LuaRun {
  const L = f.lauxlib.luaL_newstate();
  f.lualib.luaL_openlibs(L);
  vm = L;
  const p = exec(f, L, PRELUDE, "=prelude");
  if (typeof p !== "string") return { fatal: "erro interno: " + p.err };
  const u = exec(f, L, code, "=codigo");
  if (typeof u !== "string") return { fatal: tidy(u.err) };
  const check = exec(f, L, `return type(${fnName})`, "=check");
  if (check !== "function") return { fatal: `A função ${fnName} não foi definida. Ela precisa existir com esse nome exato.` };
  const harness = "local R = {}\n" + cases.map((args) => `R[#R + 1] = __run(function() return ${fnName}(${args.map(toLua).join(", ")}) end)`).join("\n") + '\nreturn "[" .. table.concat(R, ",") .. "]"';
  const h = exec(f, L, harness, "=testes");
  if (typeof h !== "string") return { fatal: tidy(h.err) };
  const parsed = JSON.parse(h) as LuaCaseResult[];
  return { results: parsed.map((r) => ({ ...r, error: r.error === undefined ? undefined : tidy(r.error) })) };
}

// ---------------------------------------------------------------------------------------------
// Playground: um programa solto, com as bibliotecas do caderno (src/lua/ect) e saída em texto, tabela e gráfico
// ---------------------------------------------------------------------------------------------

/** As bibliotecas que o programa já encontra carregadas, na ordem em que aparecem no bloco de cima. */
export const BIBLIOTECAS = ["plot", "quimica", "estatica", "calculo", "redes", "dl", "eg", "cts"] as const;
export type Biblioteca = (typeof BIBLIOTECAS)[number];

/** O bloco de cima, que a página mostra dobrado. */
export const IMPORTS = BIBLIOTECAS.map((b) => `local ${b.padEnd(8)} = require "ect.${b}"`).join("\n");

export interface ItemFigura {
  t: "linha" | "pontos" | "area" | "barras" | "seta" | "texto" | "mapa" | "segmentos";
  /** números separados por vírgula; "x" é um buraco (infinito ou indefinido) */
  p: string;
  cor: string;
  nome?: string;
  tracejada?: boolean;
  vazio?: boolean;
  hachura?: boolean;
  opaco?: boolean;
  liso?: boolean;
  s?: string;
  caixa?: boolean;
  nomes?: string[];
  /** mapa: linhas, colunas, o retângulo que ele cobre (x0, y0, x1, y1) e se veio de uma matriz, em vez de função */
  l?: number;
  c?: number;
  onde?: string;
  matriz?: boolean;
  numeros?: boolean;
  linhas?: string[];
  colunas?: string[];
}
export interface EixosFigura {
  x?: string;
  y?: string;
  titulo?: string;
  x0?: number;
  x1?: number;
  y0?: number;
  y1?: number;
  iguais?: boolean;
  logx?: boolean;
  logy?: boolean;
  esconder?: boolean;
}
export interface FiguraLua {
  /** tabela vazia do Lua chega como lista vazia */
  eixos: EixosFigura | [];
  itens: ItemFigura[];
  quadros?: ItemFigura[][];
  fps?: number;
}
export type SaidaLua = { texto: string[] } | { tabela: { cabecalho: string[]; linhas: (string | number)[][] } } | { figura: FiguraLua };
export interface LivreRun {
  saida: SaidaLua[];
  /** como o Lua diz: "codigo:12: mensagem" */
  erro?: string;
}

const MAX_LINHAS = 1000; // de texto; o resto é cortado, com aviso

const LIVRE = String.raw`
__saida = {}
do
  local fontes, prontas = __fontes, {}
  local pcall, xpcall, error, load, tostring, type, select = pcall, xpcall, error, load, tostring, type, select
  local concat, enc, match, tipo, huge = table.concat, __enc, string.match, math.type, math.huge
  local formato, gsub = string.format, string.gsub
  __fontes = nil

  -- só existem as bibliotecas do caderno: nada vem da rede
  function require(nome)
    if prontas[nome] == nil then
      if not fontes[nome] then error("não existe a biblioteca " .. tostring(nome), 2) end
      prontas[nome] = load(fontes[nome], "=" .. nome, "t")()
    end
    return prontas[nome]
  end

  local linhas = 0
  local function escreve(s)
    if linhas > ${MAX_LINHAS} then return end
    for _ in s:gmatch("\n") do linhas = linhas + 1 end
    if linhas > ${MAX_LINHAS} then s = s .. "… (parei de mostrar: passou de ${MAX_LINHAS} linhas)\n" end
    local ultimo = __saida[#__saida]
    if not (ultimo and ultimo.texto) then
      ultimo = { texto = {} }
      __saida[#__saida + 1] = ultimo
    end
    ultimo.texto[#ultimo.texto + 1] = s
  end
  -- número com até 10 algarismos: 2 em vez de 1.9999999999998, que é só o arredondamento do computador
  local function escrito(v)
    if tipo(v) ~= "float" or v ~= v then return tostring(v) end
    if v == huge or v == -huge then return v > 0 and "∞" or "-∞" end
    local tamanho = v < 0 and -v or v
    if tamanho >= 1e15 then return (gsub(formato("%.9e", v), "%.?0*e", "e")) end
    return formato(v % 1 == 0 and "%.0f" or tamanho > 1e9 and "%.14g" or "%.10g", v)
  end
  local function juntos(sep, ...)
    local t = {}
    for i = 1, select("#", ...) do t[i] = escrito((select(i, ...))) end
    return concat(t, sep)
  end
  print = function(...) escreve(juntos("\t", ...) .. "\n") end
  io = { write = function(...) escreve(juntos("", ...)) end }

  -- erro dentro de uma biblioteca: diz também a linha do programa que a chamou
  local function explica(m)
    m = tostring(m)
    if match(m, "^ect%.") then
      for nivel = 2, 40 do
        local _, onde = pcall(error, "", nivel)
        if match(onde, "^codigo:") then return onde .. m end
      end
    end
    return m
  end
  function __roda(programa)
    local f, erro = load(programa, "=codigo", "t")
    if f then
      local ok
      ok, erro = xpcall(f, explica)
      if ok then erro = nil end
    end
    return '{"saida":' .. enc(__saida) .. ',"erro":' .. enc(erro) .. "}"
  end
end
`;

/** Texto como literal de Lua entre [==[ ]==], com tantos = quantos forem precisos para não fechar antes da hora. */
function literal(s: string): string {
  let n = 0;
  while (s.includes(`]${"=".repeat(n)}]`) || s.endsWith(`]${"=".repeat(n)}`)) n++;
  return `[${"=".repeat(n)}[\n${s}]${"=".repeat(n)}]`;
}

/** Roda o programa inteiro. Mesmo com erro no meio, devolve o que já tinha saído. `fontes`: nome da biblioteca → código dela. */
export function rodarLivre(f: Fengari, codigo: string, fontes: Record<string, string>): LivreRun {
  const L = f.lauxlib.luaL_newstate();
  f.lualib.luaL_openlibs(L);
  vm = L;
  const livros = Object.entries(fontes).map(([nome, fonte]) => `["ect.${nome}"] = ${literal(fonte)}`);
  for (const [src, nome] of [[PRELUDE, "=prelude"], [`__fontes = { ${livros.join(", ")} }`, "=fontes"], [LIVRE, "=livre"]] as const) {
    const r = exec(f, L, src, nome);
    if (typeof r !== "string") return { saida: [], erro: "erro interno: " + r.err };
  }
  // os imports vão todos na primeira linha do programa: assim a linha do erro é a mesma do editor
  const r = exec(f, L, `return __roda(${literal(`${IMPORTS.replace(/\s*\n\s*/g, " ")}; ${codigo}`)})`, "=playground");
  if (typeof r !== "string") return { saida: [], erro: r.err };
  const { saida, erro } = JSON.parse(r) as { saida: SaidaLua[]; erro: string | null };
  return { saida, erro: erro ?? undefined };
}
