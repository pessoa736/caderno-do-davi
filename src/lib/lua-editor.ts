// Lógica do editor de Lua (cores, nomes declarados, sugestões, tradução do erro de sintaxe), sem DOM:
// usada pelo componente lua-editor.tsx e testada no `npm test`.

export const KEYWORDS = ["and", "break", "do", "else", "elseif", "end", "false", "for", "function", "goto", "if", "in", "local", "nil", "not", "or", "repeat", "return", "then", "true", "until", "while"];
export const LIBS: Record<string, string[]> = {
  math: ["abs", "acos", "asin", "atan", "ceil", "cos", "deg", "exp", "floor", "fmod", "huge", "log", "max", "maxinteger", "min", "mininteger", "modf", "pi", "rad", "random", "sin", "sqrt", "tan", "tointeger", "type", "ult"],
  string: ["byte", "char", "find", "format", "gmatch", "gsub", "len", "lower", "match", "rep", "reverse", "sub", "upper"],
  table: ["concat", "insert", "move", "pack", "remove", "sort", "unpack"],
};
const GLOBAIS = ["assert", "error", "ipairs", "next", "pairs", "pcall", "print", "select", "tonumber", "tostring", "type", "math", "string", "table"];
const DETALHE: Record<string, string> = {
  "math.sqrt": "(x) raiz quadrada",
  "math.abs": "(x) valor absoluto",
  "math.atan": "(y, x) ângulo em radianos, no quadrante certo",
  "math.acos": "(x) arco cosseno, em radianos",
  "math.asin": "(x) arco seno, em radianos",
  "math.cos": "(x) cosseno de x em radianos",
  "math.sin": "(x) seno de x em radianos",
  "math.tan": "(x) tangente de x em radianos",
  "math.rad": "(graus) graus → radianos",
  "math.deg": "(rad) radianos → graus",
  "math.max": "(a, b, …) o maior",
  "math.min": "(a, b, …) o menor",
  "math.pi": "π",
  "math.huge": "infinito",
  "math.floor": "(x) arredonda para baixo",
  "math.ceil": "(x) arredonda para cima",
  "math.exp": "(x) eˣ",
  "math.log": "(x [, base]) logaritmo",
  "table.insert": "(t, [pos,] v) põe v na lista",
  "table.sort": "(t [, menor]) ordena a lista",
  "table.concat": "(t, sep) junta em texto",
  "table.remove": "(t [, pos]) tira da lista",
  "string.format": '("%.2f", x) formata',
  ipairs: "(t) percorre a lista em ordem: i, valor",
  pairs: "(t) percorre todas as chaves",
  print: "(…) mostra embaixo do exemplo",
  tostring: "(v) vira texto",
  tonumber: "(s) vira número",
};

export type Tipo = "kw" | "str" | "num" | "com" | "lib" | "txt";
export type Tok = { t: Tipo; s: string };

// comentário longo | comentário | string longa | string | número | nome | resto
const RE = /(--\[(=*)\[[\s\S]*?(?:\]\2\]|$))|(--[^\n]*)|(\[(=*)\[[\s\S]*?(?:\]\5\]|$))|("(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?)|(0[xX][\da-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|([A-Za-z_]\w*)|(\s+|[\s\S])/g;

/** Quebra o código em linhas de tokens coloridos (um token de várias linhas é dividido entre elas). */
export function colorir(code: string): Tok[][] {
  const linhas: Tok[][] = [[]];
  const push = (t: Tipo, s: string) =>
    s.split("\n").forEach((parte, i) => {
      if (i > 0) linhas.push([]);
      if (parte) linhas[linhas.length - 1].push({ t, s: parte });
    });
  for (const m of code.matchAll(RE)) {
    if (m[1] || m[3]) push("com", m[0]);
    else if (m[4] || m[6]) push("str", m[0]);
    else if (m[7]) push("num", m[0]);
    else if (m[8]) push(KEYWORDS.includes(m[8]) ? "kw" : GLOBAIS.includes(m[8]) ? "lib" : "txt", m[0]);
    else push("txt", m[0]);
  }
  return linhas;
}

/** Nomes que o próprio código declarou: locais, funções, parâmetros e variáveis de laço. */
export function nomesDoCodigo(code: string): string[] {
  const s = new Set<string>();
  const add = (lista: string) =>
    lista.split(",").forEach((n) => {
      const t = n.trim();
      if (/^[A-Za-z_]\w*$/.test(t) && !KEYWORDS.includes(t)) s.add(t);
    });
  for (const m of code.matchAll(/\bfunction\s+([A-Za-z_]\w*)/g)) s.add(m[1]);
  for (const m of code.matchAll(/\blocal\s+([A-Za-z_][\w \t,]*)/g)) add(m[1]);
  for (const m of code.matchAll(/\bfunction\b[^(\n]*\(([^)]*)\)/g)) add(m[1]);
  for (const m of code.matchAll(/\bfor\s+([\w \t,]+?)\s*(?:=|\bin\b)/g)) add(m[1]);
  return [...s];
}

/** Campos usados depois de um ponto (c.P, f.tipo…), fora das bibliotecas. */
function camposDoCodigo(code: string): string[] {
  const s = new Set<string>();
  for (const m of code.matchAll(/([A-Za-z_]\w*)\.([A-Za-z_]\w*)/g)) if (!LIBS[m[1]]) s.add(m[2]);
  return [...s];
}

export type Item = { nome: string; tipo: string; detalhe?: string };

/** O que sugerir para o texto antes do cursor. null = nada a sugerir. */
export function sugestoes(code: string, pos: number, campos: string[], forcar = false, defs = ""): { inicio: number; itens: Item[] } | null {
  const antes = code.slice(0, pos);
  const linha = antes.slice(antes.lastIndexOf("\n") + 1);
  if (/--/.test(linha.replace(/"[^"]*"|'[^']*'/g, ""))) return null; // dentro de comentário
  if ((linha.match(/"/g)?.length ?? 0) % 2 === 1 || (linha.match(/'/g)?.length ?? 0) % 2 === 1) return null; // dentro de string
  const membro = antes.match(/(?<![\w.])([A-Za-z_][\w.]*)\.([A-Za-z_]\w*)?$/);
  const tipos = lerAnotacoes(defs + "\n" + code);
  const vars = tiposDasVariaveis(code, tipos);
  let prefixo: string;
  let itens: Item[];
  if (membro) {
    prefixo = membro[2] ?? "";
    const obj = membro[1];
    const cls = tipoDoCaminho(obj, vars, tipos);
    const doTipo = cls ? tipos.classes.get(cls.replace(/\|nil$/, "")) : undefined;
    itens = LIBS[obj]
      ? LIBS[obj].map((n) => ({ nome: n, tipo: obj, detalhe: DETALHE[`${obj}.${n}`] }))
      : doTipo // o objeto tem tipo conhecido: só os campos dele, com o tipo de cada um
        ? doTipo.map((c) => ({ nome: c.nome, tipo: "campo", detalhe: `${c.tipo}${c.opcional ? " (opcional)" : ""}` }))
        : [...new Set([...campos, ...camposDoCodigo(code)])].map((n) => ({ nome: n, tipo: "campo" }));
  } else {
    const w = antes.match(/[A-Za-z_]\w*$/);
    if (!w && !forcar) return null;
    prefixo = w?.[0] ?? "";
    if (/[\w.]$/.test(antes.slice(0, antes.length - prefixo.length)) && prefixo) return null; // número como 1e5
    itens = [
      ...nomesDoCodigo(code).map((n) => ({ nome: n, tipo: "variável", detalhe: vars.get(n) })),
      ...GLOBAIS.map((n) => ({ nome: n, tipo: LIBS[n] ? "biblioteca" : "função", detalhe: DETALHE[n] })),
      ...KEYWORDS.map((n) => ({ nome: n, tipo: "palavra" })),
    ];
  }
  const vistos = new Set<string>();
  const filtrados = itens.filter((i) => i.nome.startsWith(prefixo) && i.nome !== prefixo && !vistos.has(i.nome) && vistos.add(i.nome));
  if (!filtrados.length || (!prefixo && !membro && !forcar)) return null;
  return { inicio: pos - prefixo.length, itens: filtrados.slice(0, 8) };
}

export const traduzir = (m: string) =>
  m
    .replace(/'<eof>' expected/, "sobrou algo depois do fim (um 'end' a mais?)")
    .replace(/<name> expected/, "esperava um nome (de variável ou de campo)")
    .replace(/'(\w+)' expected \(to close '(\w+)' at line (\d+)\)/, "falta '$1' para fechar o '$2' da linha $3")
    .replace(/'(.+?)' expected/, "esperava '$1'")
    .replace(/unexpected symbol/, "símbolo inesperado")
    .replace(/unfinished string/, "texto entre aspas sem fechar")
    .replace(/unfinished long (string|comment)/, "bloco [[ ]] sem fechar")
    .replace(/malformed number/, "número mal escrito")
    .replace(/near <eof>/, "no fim do código")
    .replace(/near '(.+?)'/, "perto de '$1'");


// ---------------------------------------------------------------------------------------------
// Tipos no formato do Lua Language Server (---@class, ---@field, ---@param, ---@return)
// ---------------------------------------------------------------------------------------------

type JsonV = null | boolean | number | string | JsonV[] | { [k: string]: JsonV };

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** cargas → Carga, itens → Item, apoios → Apoio: nome de classe para os elementos de uma lista. */
const singular = (s: string) => maiuscula(/ns$/.test(s) ? s.replace(/ns$/, "m") : /[^s]s$/.test(s) ? s.slice(0, -1) : s);

/**
 * Escreve as anotações de uma função a partir dos casos de teste: o formato de cada parâmetro e do
 * retorno sai dos próprios valores (listas viram T[], tabelas com chave viram ---@class, campo que
 * falta em alguma tabela vira opcional, nil em algum retorno vira |nil).
 */
export function gerarAnotacoes(signature: string, casos: { args: JsonV[]; expected: JsonV }[]): string {
  const params = (signature.match(/\(([^)]*)\)/)?.[1] ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  const classes = new Map<string, Map<string, { tipos: JsonV[]; vezes: number }>>();
  const contagem = new Map<string, number>();
  const tipoDe = (vals: JsonV[], nome: string): string => {
    const presentes = vals.filter((v) => v !== null);
    const nil = presentes.length < vals.length;
    const tipos = new Set<string>();
    if (presentes.some((v) => typeof v === "number")) tipos.add("number");
    if (presentes.some((v) => typeof v === "string")) tipos.add("string");
    if (presentes.some((v) => typeof v === "boolean")) tipos.add("boolean");
    const listas = presentes.filter((v): v is JsonV[] => Array.isArray(v));
    if (listas.length) {
      const elems = listas.flat();
      tipos.add(elems.length ? `${tipoDe(elems, nome).replace(/\|nil$/, "")}[]` : "table");
    }
    const objs = presentes.filter((v): v is { [k: string]: JsonV } => !!v && typeof v === "object" && !Array.isArray(v));
    // dicionário (as chaves mudam de um caso para outro, como { H = 2, O = 1 }): table<string, T>
    const chaves = new Set(objs.flatMap((o) => Object.keys(o)));
    const dicionario = objs.length >= 2 && chaves.size >= 3 && [...chaves].every((k) => objs.some((o) => !(k in o)));
    if (dicionario) tipos.add(`table<string, ${tipoDe(objs.flatMap((o) => Object.values(o)), nome).replace(/\|nil$/, "")}>`);
    else if (objs.length) {
      const cls = singular(nome);
      const campos = classes.get(cls) ?? new Map<string, { tipos: JsonV[]; vezes: number }>();
      classes.set(cls, campos);
      contagem.set(cls, (contagem.get(cls) ?? 0) + objs.length);
      for (const o of objs)
        for (const [k, v] of Object.entries(o)) {
          const c = campos.get(k) ?? { tipos: [], vezes: 0 };
          c.tipos.push(v);
          c.vezes++;
          campos.set(k, c);
        }
      tipos.add(cls);
    }
    const t = [...tipos].join("|") || "any";
    return nil ? `${t}|nil` : t;
  };
  const tiposParams = params.map((p, i) => tipoDe(casos.map((c) => c.args[i] ?? null), p));
  const tipoRet = tipoDe(casos.map((c) => c.expected), "resultado");
  // os campos das classes são resolvidos depois de todas as chamadas (uma classe pode ganhar campo de outro caso)
  const linhas: string[] = [];
  const feitas = new Set<string>();
  const escreverClasses = () => {
    for (const [cls, campos] of classes) {
      if (feitas.has(cls)) continue;
      feitas.add(cls);
      const total = contagem.get(cls) ?? 0;
      const fs = [...campos].map(([k, c]) => `---@field ${k}${c.vezes < total ? "?" : ""} ${tipoDe(c.tipos, k).replace(/\|nil$/, "")}`);
      linhas.push(`---@class ${cls}`, ...fs, "");
    }
  };
  escreverClasses();
  escreverClasses(); // classes que só apareceram dentro de campos
  params.forEach((p, i) => linhas.push(`---@param ${p} ${tiposParams[i]}`));
  linhas.push(`---@return ${tipoRet}`);
  return linhas.join("\n");
}

export interface Campo {
  nome: string;
  tipo: string;
  opcional: boolean;
}
export interface Tipos {
  classes: Map<string, Campo[]>;
  params: Map<string, string>;
}

/** Lê as anotações ---@class/---@field/---@param de um texto (o código da pessoa e as definições do problema). */
export function lerAnotacoes(texto: string): Tipos {
  const classes = new Map<string, Campo[]>();
  const params = new Map<string, string>();
  let atual: Campo[] | null = null;
  for (const l of texto.split("\n")) {
    const c = l.match(/^\s*---@class\s+([A-Za-z_]\w*)/);
    const f = l.match(/^\s*---@field\s+([A-Za-z_]\w*)(\??)\s+(\S+)/);
    const p = l.match(/^\s*---@param\s+([A-Za-z_]\w*)\??\s+(\S+)/);
    if (c) {
      atual = classes.get(c[1]) ?? [];
      classes.set(c[1], atual);
    } else if (f && atual) {
      if (!atual.some((x) => x.nome === f[1])) atual.push({ nome: f[1], tipo: f[3], opcional: f[2] === "?" });
    } else {
      if (p) params.set(p[1], p[2]);
      if (!/^\s*---/.test(l)) atual = null;
    }
  }
  return { classes, params };
}

const semNil = (t: string) => t.replace(/\|nil$/, "");
const elemento = (t: string | undefined) => {
  if (!t) return undefined;
  const u = semNil(t);
  if (u.endsWith("[]")) return u.slice(0, -2);
  return u.match(/^table<[^,]+,\s*(.+)>$/)?.[1];
};

/**
 * Tipo de cada variável do código, pelo que dá para ver sem rodar: os parâmetros anotados, o elemento
 * de `for _, v in ipairs(lista)`, `local v = lista[i]`, `local v = obj.campo` e `local v = outra`.
 */
export function tiposDasVariaveis(code: string, t: Tipos): Map<string, string> {
  const vars = new Map(t.params);
  const campo = (tipo: string | undefined, nome: string) => (tipo ? t.classes.get(semNil(tipo))?.find((c) => c.nome === nome)?.tipo : undefined);
  const re = /for\s+[A-Za-z_]\w*\s*,\s*([A-Za-z_]\w*)\s+in\s+i?pairs\s*\(\s*([A-Za-z_][\w.]*)\s*\)|local\s+([A-Za-z_]\w*)\s*=\s*([A-Za-z_]\w*)\s*\[[^\]\n]*\]|local\s+([A-Za-z_]\w*)\s*=\s*([A-Za-z_]\w*)\.([A-Za-z_]\w*)\s*(?=$|\n|--)|local\s+([A-Za-z_]\w*)\s*=\s*([A-Za-z_]\w*)\s*(?=$|\n|--)/g;
  for (const m of code.matchAll(re)) {
    if (m[1]) {
      const e = elemento(tipoDoCaminho(m[2], vars, t));
      if (e) vars.set(m[1], e);
    } else if (m[3]) {
      const e = elemento(vars.get(m[4]));
      if (e) vars.set(m[3], e);
    } else if (m[5]) {
      const tc = campo(vars.get(m[6]), m[7]);
      if (tc) vars.set(m[5], tc);
    } else if (m[8] && vars.has(m[9])) vars.set(m[8], vars.get(m[9])!);
  }
  return vars;
}

/** Tipo de `a.b.c`: o da variável a, depois o do campo b, depois o do campo c. */
export function tipoDoCaminho(caminho: string, vars: Map<string, string>, t: Tipos): string | undefined {
  const [v, ...resto] = caminho.split(".");
  let tipo = vars.get(v);
  for (const k of resto) tipo = tipo ? t.classes.get(semNil(tipo))?.find((c) => c.nome === k)?.tipo : undefined;
  return tipo;
}
