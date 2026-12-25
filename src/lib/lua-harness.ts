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
 * Tetos de memória da VM. O relógio não basta: em 1 s, `while true do s = s .. s end` passa de 5 GB, e em 10 s uma lista que
 * cresce sem parar passa de 2 GB. A aba cai, e o código da pessoa vai junto. Aqui a memória é contada em itens de tabela,
 * de uns 120 bytes cada um: 2 milhões dão uns 250 MB.
 */
const MAX_TEXTO = 16 * 1024 * 1024; // bytes num texto só
let maxItens = 2_000_000;

type Valor = { value: unknown };
type Texto = { realstring: Uint8Array };
/** O que a pesagem enxerga por dentro do fengari: tabela, função, função do motor e corrotina. */
type Peca = { strong?: Map<unknown, unknown>; f?: Item; metatable?: object | null; upvals?: Valor[]; upvalue?: Valor[]; stack?: Valor[] };
type Item = { key: Valor; value: Valor; n?: Item };
type Estado = { l_G: { l_registry: Valor } };

let vm: Estado | null = null; // a VM que está rodando; é uma por vez, porque tudo aqui é síncrono
let folga = 0; // quanto ainda dá para criar antes de pesar de novo
let tratador: ((L: unknown) => number) | null = null; // o dela, que põe erro do motor em erro de Lua (novaVm)
let parou = false; // passou do prazo

/** Quantos itens o programa segura agora: segue tudo que as variáveis dele alcançam. Tabela e função valem 3; 100 letras, 1. */
function pesar(L: Estado): number {
  const vistos = new Set<object>();
  const fila: Peca[] = [];
  let peso = 0;
  const ver = (v: Valor | null | undefined) => {
    const o = v?.value as (Peca & Partial<Texto>) | null | undefined;
    if (typeof o !== "object" || o === null) return;
    const letras = o.realstring?.length;
    if ((letras !== undefined && letras < 1000) || vistos.has(o)) return;
    vistos.add(o);
    if (letras) peso += letras / 100;
    else (peso += 3), fila.push(o);
  };
  ver(L.l_G.l_registry);
  for (let o = fila.pop(); o; o = fila.pop()) {
    if (o.strong) {
      peso += o.strong.size;
      for (let i = o.f; i; i = i.n) (ver(i.key), ver(i.value));
      ver({ value: o.metatable });
    } else {
      if (o.stack) peso += o.stack.length / 4;
      (o.upvals ?? o.upvalue ?? o.stack)?.forEach(ver);
    }
  }
  return peso;
}

function gastar(itens: number) {
  folga -= itens;
  if (folga > 0 || !vm) return;
  const peso = pesar(vm);
  if (peso > maxItens) {
    folga = maxItens / 100;
    throw new RangeError("memória cheia: tem uma lista que cresce sem parar?");
  }
  // quanto mais cheia, mais longe a próxima pesagem, para ela custar sempre uma parte pequena do tempo; perto do teto, não
  folga = Math.max(maxItens / 4, Math.min(peso, maxItens - peso));
}

/** Liga os tetos. Recebe duas peças internas do fengari: a classe dos textos, por onde passa todo texto novo, e a API de C. */
export function limitarMemoria(TString: { prototype: object }, lapi: { lua_pushcfunction(L: unknown, f: unknown): void }, itens = maxItens) {
  maxItens = itens;
  Object.defineProperty(TString.prototype, "realstring", {
    get(this: { letras: Uint8Array }) {
      return this.letras;
    },
    set(this: { letras: Uint8Array }, s: Uint8Array) {
      if (s.length > MAX_TEXTO) throw new RangeError("texto grande demais");
      this.letras = s;
      if (s.length > 1000) gastar(s.length / 100);
    },
  });
  // e todo item novo de tabela: antes de guardar um, o fengari esvazia a lista de chaves apagadas dela, que quase nunca tem nada
  const esvaziar = Map.prototype.clear;
  Map.prototype.clear = function () {
    gastar(1);
    if (this.size) esvaziar.call(this);
  };
  // dentro de uma função Lua a pilha dela está sempre cheia, e o tratador do erro não caberia
  const empilhar = lapi.lua_pushcfunction;
  lapi.lua_pushcfunction = (L, f) => {
    const { ci, top } = L as { ci: { top: number }; top: number };
    if (f === tratador) ci.top = Math.max(ci.top, top + 2);
    empilhar(L, f);
  };
}

// Globais auxiliares: sem as bibliotecas que saem da VM, print capturado, serialização Lua → JSON e execução protegida.
// As que saem: no navegador, `package`, `require`, `dofile` e `loadfile` do fengari buscam arquivos pela rede, e
// `package.loadlib` roda JavaScript de qualquer endereço. Um código Lua colado de outra pessoa não precisa de nada disso.
const PRELUDE = String.raw`
for _, nome in ipairs({ "package", "require", "dofile", "loadfile", "io", "debug" }) do _G[nome] = nil end
os = { time = os.time, clock = os.clock, date = os.date, difftime = os.difftime }
-- guardadas aqui: quem chama de table, string ou type uma variável sua não perde a resposta
local type, tostring, pairs, pcall, select, error = type, tostring, pairs, pcall, select, error
local concat, sort, huge, tipo, valido = table.concat, table.sort, math.huge, math.type, utf8.len
local formato, gsub, sub, byte, rep = string.format, string.gsub, string.sub, string.byte, string.rep
string.rep = function(s, n, sep)
  if (#s + #(sep or "")) * n > ${MAX_TEXTO} then error("texto grande demais", 2) end
  return rep(s, n, sep)
end
local out = {}
print = function(...)
  local t = {}
  for i = 1, select("#", ...) do t[#t + 1] = tostring((select(i, ...))) end
  out[#out + 1] = concat(t, "\t")
end
io = { write = function(...) out[#out + 1] = concat({ ... }) end }
-- byte que não forma letra (metade de um "é", por exemplo) sai como �, senão o texto inteiro não abre do outro lado
local function letras(s)
  local t, i, ruim = {}, 1, select(2, valido(s))
  while ruim do
    t[#t + 1] = sub(s, i, ruim - 1) .. "\u{FFFD}"
    i = ruim + 1
    ruim = select(2, valido(s, i))
  end
  return i == 1 and s or concat(t) .. sub(s, i)
end
local function str(s)
  return '"' .. gsub(letras(s), '[%c"\\]', function(c)
    if c == '"' then return '\\"' elseif c == "\\" then return "\\\\" end
    return formato("\\u%04x", byte(c))
  end) .. '"'
end
local function enc(v)
  local t = type(v)
  if v == nil then return "null"
  elseif t == "boolean" then return tostring(v)
  elseif t == "number" then
    if v ~= v or v == huge or v == -huge then return "null" end
    if tipo(v) == "integer" then return tostring(v) end
    return formato("%.17g", v)
  elseif t == "string" then return str(v)
  elseif t == "table" then
    local n, count = #v, 0
    for _ in pairs(v) do count = count + 1 end
    local parts = {}
    if count == n then
      for i = 1, n do parts[i] = enc(v[i]) end
      return "[" .. concat(parts, ",") .. "]"
    end
    for k, x in pairs(v) do parts[#parts + 1] = str(tostring(k)) .. ":" .. enc(x) end
    sort(parts)
    return "{" .. concat(parts, ",") .. "}"
  end
  return str("<" .. t .. ">")
end
__enc, __tipo = enc, type
function __run(f)
  out = {}
  local ok, r = pcall(f)
  if ok then return '{"value":' .. enc(r) .. ',"logs":' .. enc(out) .. "}" end
  return '{"error":' .. enc(tostring(r)) .. ',"logs":' .. enc(out) .. "}"
end
`;

/** JS → literal Lua (arrays viram tabelas 1-indexadas, objetos viram {["k"] = v}). */
export function toLua(v: Json): string {
  if (v === null) return "nil";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : v > 0 ? "(1/0)" : "(-1/0)";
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
    lua_touserdata(L: unknown, i: number): unknown;
    lua_pushstring(L: unknown, s: Uint8Array): void;
    lua_atnativeerror(L: unknown, f: (L: unknown) => number): void;
    lua_sethook(L: unknown, f: () => void, quando: number, cada: number): void;
    LUA_MASKCOUNT: number;
  };
  lauxlib: {
    luaL_newstate(): unknown;
    luaL_loadbuffer(L: unknown, s: Uint8Array, sz: number | null, name: Uint8Array): number;
    luaL_where(L: unknown, nivel: number): void;
  };
  lualib: { luaL_openlibs(L: unknown): void };
  to_luastring(s: string): Uint8Array;
}

/** VM nova, dentro dos tetos. Erro do motor (memória, prazo, pilha do JavaScript) vira erro de Lua com a linha, e o pcall do programa o pega. */
function novaVm(f: Fengari, segundos: number): Estado {
  const { lua, lauxlib } = f;
  const L = lauxlib.luaL_newstate();
  f.lualib.luaL_openlibs(L);
  tratador = (L) => {
    const msg = String((lua.lua_touserdata(L, 1) as Error)?.message);
    let onde = "";
    // sobe até a linha do programa: o erro pode ter estourado dentro de table.insert, ou de uma biblioteca
    for (let nivel = 1; nivel < 100 && !onde.startsWith("codigo:"); nivel++) {
      lua.lua_settop(L, 0);
      lauxlib.luaL_where(L, nivel);
      onde = lua.lua_tojsstring(L, -1) || onde;
    }
    lua.lua_settop(L, 0);
    lua.lua_pushstring(L, f.to_luastring(onde + (/call stack|recursion/i.test(msg) ? "stack overflow" : msg)));
    return 1;
  };
  lua.lua_atnativeerror(L, tratador);
  // o laço sem fim para por dentro: assim o erro diz a linha, e o que já tinha saído não se perde. O relógio de fora
  // (runner.ts), que mata o worker, fica para o que nem isso alcança
  const fim = Date.now() + segundos * 1000;
  parou = false;
  lua.lua_sethook(L, () => {
    if (parou || Date.now() < fim) return;
    parou = true;
    throw new RangeError(`passou de ${segundos} segundos. Tem um laço que nunca termina?`);
  }, lua.LUA_MASKCOUNT, 100_000);
  folga = maxItens / 4;
  return (vm = L as Estado);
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

export function runLua(f: Fengari, code: string, fnName: string, cases: Json[][], segundos = Infinity): LuaRun {
  try {
    return casos(f, novaVm(f, segundos), code, fnName, cases);
  } finally {
    vm = null;
  }
}
function casos(f: Fengari, L: unknown, code: string, fnName: string, cases: Json[][]): LuaRun {
  const p = exec(f, L, PRELUDE, "=prelude");
  if (typeof p !== "string") return { fatal: "erro interno: " + p.err };
  const u = exec(f, L, code, "=codigo");
  if (typeof u !== "string") return { fatal: tidy(u.err) };
  const check = exec(f, L, `return __tipo(${fnName})`, "=check");
  if (check !== "function") return { fatal: `A função ${fnName} não foi definida. Ela precisa existir com esse nome exato.` };
  const results: LuaCaseResult[] = [];
  for (const args of cases) {
    const h = exec(f, L, `return __run(function() return ${fnName}(${args.map(toLua).join(", ")}) end)`, "=testes");
    if (typeof h !== "string") return { fatal: tidy(h.err) };
    const r = JSON.parse(h) as LuaCaseResult;
    if (r.error !== undefined) r.error = tidy(r.error);
    if (parou) return { fatal: r.error ?? "passou do tempo" };
    results.push(r);
  }
  return { results };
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
const MAX_LETRAS = 100_000;

const LIVRE = String.raw`
__saida = {}
do
  local fontes, prontas = __fontes, {}
  local pcall, xpcall, error, load, tostring, type, select = pcall, xpcall, error, load, tostring, type, select
  local concat, enc, match, tipo, huge = table.concat, __enc, string.match, math.type, math.huge
  local formato, gsub = string.format, string.gsub
  __fontes = nil

  -- só existem as bibliotecas do caderno: nada vem da rede. Elas têm a sua cópia de math, string e table, para continuarem
  -- funcionando num programa que use esses nomes para outra coisa
  local limpo = {}
  function require(nome)
    if prontas[nome] == nil then
      if not fontes[nome] then error("não existe a biblioteca " .. tostring(nome), 2) end
      prontas[nome] = load(fontes[nome], "=" .. nome, "t", limpo)()
    end
    return prontas[nome]
  end
  for k, v in pairs(_G) do
    if type(v) == "table" and v ~= _G and v ~= __saida then
      limpo[k] = {}
      for nome, x in pairs(v) do limpo[k][nome] = x end
    else
      limpo[k] = v
    end
  end

  local linhas, letras = 0, 0
  local function escreve(s)
    if linhas > ${MAX_LINHAS} or letras > ${MAX_LETRAS} then return end
    s = s:sub(1, ${MAX_LETRAS} + 1 - letras)
    letras = letras + #s
    for _ in s:gmatch("\n") do linhas = linhas + 1 end
    if letras > ${MAX_LETRAS} then s = s .. "\n… (parei de mostrar: passou de ${MAX_LETRAS / 1000} mil letras)\n"
    elseif linhas > ${MAX_LINHAS} then s = s .. "… (parei de mostrar: passou de ${MAX_LINHAS} linhas)\n" end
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
export function rodarLivre(f: Fengari, codigo: string, fontes: Record<string, string>, segundos = Infinity): LivreRun {
  try {
    return programa(f, novaVm(f, segundos), codigo, fontes);
  } finally {
    vm = null;
  }
}
function programa(f: Fengari, L: unknown, codigo: string, fontes: Record<string, string>): LivreRun {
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
