// Lógica do editor de Lua (cores, nomes declarados, sugestões, tradução do erro de sintaxe), sem DOM:
// usada pelo componente lua-editor.tsx e testada no `npm test`.
import type { BibliotecaDoc } from "./ect-doc.ts";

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

/** tag e typ: anotações LuaLS (---@param nome tipo): a etiqueta e o tipo. */
export type Tipo = "kw" | "str" | "num" | "com" | "lib" | "txt" | "tag" | "typ";
export type Tok = { t: Tipo; s: string };

// comentário longo | comentário | string longa | string | número | nome | resto
const RE = /(--\[(=*)\[[\s\S]*?(?:\]\2\]|$))|(--[^\n]*)|(\[(=*)\[[\s\S]*?(?:\]\5\]|$))|("(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?)|(0[xX][\da-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|([A-Za-z_]\w*)|(\s+|[\s\S])/g;

/**
 * Colore uma linha de anotação LuaLS: `---` e a descrição como comentário, `@class` como etiqueta,
 * nomes normais e tipos (`number`, `Carga[]`, `table<string, number>`, `number|nil`) na cor de tipo.
 */
function anotacao(linha: string, push: (t: Tipo, s: string) => void) {
  const m = linha.match(/^(---\s*)(@\w+)(.*)$/)!;
  push("com", m[1]);
  push("tag", m[2]);
  let resto = m[3];
  const pega = (re: RegExp, t: Tipo) => {
    const x = resto.match(re);
    if (!x) return false;
    if (x[1]) push("txt", x[1]); // espaço antes
    push(t, x[2]);
    resto = resto.slice(x[0].length);
    return true;
  };
  const TIPO = /^(\s+)((?:table<[^>\n]*>|[A-Za-z_][\w.]*)(?:\[\])*(?:\|(?:table<[^>\n]*>|[A-Za-z_][\w.]*)(?:\[\])*)*)/;
  if (m[2] === "@class") pega(TIPO, "typ");
  else if (m[2] === "@field" || m[2] === "@param") {
    if (pega(/^(\s+)([A-Za-z_]\w*\??)/, "txt")) pega(TIPO, "typ");
  } else if (m[2] === "@return") pega(TIPO, "typ");
  if (resto) push("com", resto);
}

/** Quebra o código em linhas de tokens coloridos (um token de várias linhas é dividido entre elas). `libs`: nomes de bibliotecas a mais. */
export function colorir(code: string, libs: BibliotecaDoc[] = []): Tok[][] {
  const linhas: Tok[][] = [[]];
  const push = (t: Tipo, s: string) =>
    s.split("\n").forEach((parte, i) => {
      if (i > 0) linhas.push([]);
      if (parte) linhas[linhas.length - 1].push({ t, s: parte });
    });
  for (const m of code.matchAll(RE)) {
    if (m[3] && /^---\s*@/.test(m[0])) anotacao(m[0], push);
    else if (m[1] || m[3]) push("com", m[0]);
    else if (m[4] || m[6]) push("str", m[0]);
    else if (m[7]) push("num", m[0]);
    else if (m[8]) push(KEYWORDS.includes(m[8]) ? "kw" : GLOBAIS.includes(m[8]) || libs.some((l) => l.nome === m[8]) ? "lib" : "txt", m[0]);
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

/** `insere`: o que entra no código no lugar do nome (nas bibliotecas do playground, uma chamada pronta). */
export type Item = { nome: string; tipo: string; detalhe?: string; insere?: string };

/** O que sugerir para o texto antes do cursor. null = nada a sugerir. */
export function sugestoes(code: string, pos: number, campos: string[], forcar = false, defs = "", libs: BibliotecaDoc[] = []): { inicio: number; itens: Item[] } | null {
  const antes = code.slice(0, pos);
  const linha = antes.slice(antes.lastIndexOf("\n") + 1);
  if (/--/.test(linha.replace(/"[^"]*"|'[^']*'/g, ""))) return null; // dentro de comentário
  if ((linha.match(/"/g)?.length ?? 0) % 2 === 1 || (linha.match(/'/g)?.length ?? 0) % 2 === 1) return null; // dentro de string
  const membro = antes.match(/(?<![\w.])([A-Za-z_][\w.]*)\.([A-Za-z_]\w*)?$/);
  const tipos = lerAnotacoes(defs + "\n" + code);
  const vars = tiposDasVariaveis(code, tipos, libs);
  let prefixo: string;
  let itens: Item[];
  let quantas = 8;
  const lib = membro && libs.find((l) => l.nome === membro[1]);
  if (lib) {
    prefixo = membro[2] ?? "";
    quantas = 40; // a lista rola: é o jeito de ver tudo que a biblioteca tem
    const jaChama = /^\w*\s*[({]/.test(code.slice(pos)); // trocando só o nome de uma chamada que já existe
    itens = [
      ...lib.funcoes.map((f) => ({ nome: f.nome, tipo: lib.nome, detalhe: f.descricao, insere: jaChama ? undefined : f.exemplo.replace(`${lib.nome}.`, "") })),
      ...lib.constantes.map((c) => ({ nome: c.nome, tipo: "campo", detalhe: c.descricao })),
    ];
  } else if (membro) {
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
      ...libs.map((l) => ({ nome: l.nome, tipo: "biblioteca", detalhe: l.resumo })),
      ...GLOBAIS.map((n) => ({ nome: n, tipo: LIBS[n] ? "biblioteca" : "função", detalhe: DETALHE[n] })),
      ...KEYWORDS.map((n) => ({ nome: n, tipo: "palavra" })),
    ];
  }
  const vistos = new Set<string>();
  const filtrados = itens.filter((i) => i.nome.startsWith(prefixo) && i.nome !== prefixo && !vistos.has(i.nome) && vistos.add(i.nome));
  if (!filtrados.length || (!prefixo && !membro && !forcar)) return null;
  return { inicio: pos - prefixo.length, itens: filtrados.slice(0, quantas) };
}

const TIPO: Record<string, string> = { nil: "nil", number: "número", string: "texto", table: "tabela", function: "função", boolean: "true ou false" };
const tipo = (t: string) => TIPO[t] ?? t;
/** O nome que o Lua põe no fim do erro: (local 'x'), (field 'P'), (global 'f'). Sem nome, o erro é numa conta do meio. */
const quem = (nome: string | undefined, t: string) => (nome ? `'${nome}', que é ${tipo(t)}` : `um valor que é ${tipo(t)}`);
const NOME = String.raw`(?: \((?:local|field|global|upvalue|method|constant) '([^']*)'\))?`;

/** Mensagem de erro do Lua em português: as de sintaxe e as que aparecem ao rodar. O que não estiver aqui sai como veio. */
export const traduzir = (m: string) =>
  m
    .replace(new RegExp(`attempt to call a (\\w+) value${NOME}`), (_, t, n) => `tentou chamar ${quem(n, t)}, e não uma função`)
    .replace(new RegExp(`attempt to index a (\\w+) value${NOME}`), (_, t, n) => `tentou acessar um campo de ${quem(n, t)}`)
    .replace(new RegExp(`attempt to perform arithmetic on a (\\w+) value${NOME}`), (_, t, n) => `tentou fazer conta com ${quem(n, t)}`)
    .replace(new RegExp(`attempt to concatenate a (\\w+) value${NOME}`), (_, t, n) => `tentou juntar com .. ${quem(n, t)}`)
    .replace(new RegExp(`attempt to get length of a (\\w+) value${NOME}`), (_, t, n) => `tentou medir com # ${quem(n, t)}`)
    .replace(/attempt to compare two (\w+) values/, (_, t) => `tentou comparar dois valores do tipo ${tipo(t)}`)
    .replace(/attempt to compare (\w+) with (\w+)/, (_, a, b) => `tentou comparar ${tipo(a)} com ${tipo(b)}`)
    .replace(/bad argument #1 to 'for iterator' \((\w+) expected, got (\w+)\)/, (_, quer, veio) => `o for precisa percorrer ${tipo(quer)}, e veio ${tipo(veio)}`)
    .replace(/bad argument #(\d+) to '([^']*)' \((\w+) expected, got (?:no value|(\w+))\)/, (_, n, f, quer, veio) => `argumento ${n} de '${f}': esperava ${tipo(quer)}, veio ${veio ? tipo(veio) : "nada"}`)
    .replace(/'for' (initial value|limit|step) must be a number/, (_, q) => `${({ "initial value": "o começo", limit: "o fim", step: "o passo" } as Record<string, string>)[q]} do for tem de ser número`)
    .replace(/attempt to perform 'n%+0'/, "resto de divisão por zero")
    .replace(/attempt to divide by zero/, "divisão inteira por zero")
    .replace(/number(?: \([^)]*\))? has no integer representation/, "o número não é inteiro")
    .replace(/table index is nil/, "a chave da tabela é nil")
    .replace(/(?:JS )?stack overflow[\s\S]*/, "pilha cheia: uma função chama a si mesma sem parar")
    .replace(/'<eof>' expected/, "sobrou algo depois do fim (um 'end' a mais?)")
    .replace(/<name> expected/, "esperava um nome (de variável ou de campo)")
    .replace(/'(\S+?)' expected \(to close '(\S+?)' at line (\d+)\)/, "falta '$1' para fechar o '$2' da linha $3")
    .replace(/'(.+?)' expected/, "esperava '$1'")
    .replace(/unexpected symbol/, "símbolo inesperado")
    .replace(/unfinished string/, "texto entre aspas sem fechar")
    .replace(/unfinished long (string|comment)/, "bloco [[ ]] sem fechar")
    .replace(/malformed number/, "número mal escrito")
    .replace(/near <eof>/, "no fim do código")
    .replace(/near '(.+?)'/, "perto de '$1'");

/** Erro do playground ("codigo:12: mensagem") em linha e mensagem. Se estourou dentro de uma biblioteca, diz em qual. */
export function lerErro(e: string): { linha?: number; msg: string } {
  const m = e.match(/^(?:codigo:\d+:\s*)*codigo:(\d+):\s*([\s\S]*)$/); // uma corrotina repassa o erro com a linha dela na frente
  const resto = m ? m[2] : e;
  const dentro = resto.match(/^ect\.(\w+):\d+:\s*([\s\S]*)$/);
  const msg = dentro ? `${traduzir(dentro[2])} (dentro de ${dentro[1]}: confira os valores que você passou)` : traduzir(resto);
  return { linha: m ? Number(m[1]) : undefined, msg };
}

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
 * de `for _, v in ipairs(lista)`, `local v = lista[i]`, `local v = obj.campo`, `local v = outra` e,
 * no playground, o que uma função de biblioteca devolve (`local v = estatica.viga{…}`).
 */
export function tiposDasVariaveis(code: string, t: Tipos, libs: BibliotecaDoc[] = []): Map<string, string> {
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
  if (libs.length)
    for (const m of code.matchAll(/local\s+([A-Za-z_]\w*)\s*=\s*([A-Za-z_]\w*)\.([A-Za-z_]\w*)\s*[({]/g)) {
      const tipo = libs.find((l) => l.nome === m[2])?.funcoes.find((f) => f.nome === m[3])?.retorno?.split(",")[0].trim();
      if (tipo && t.classes.has(tipo)) vars.set(m[1], tipo);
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

// ---------- caixa de informação ao parar o mouse em cima de um nome (hover do VS Code) ----------

const KW_DETALHE: Record<string, string> = {
  local: "cria uma variável que só existe dentro do bloco atual",
  function: "começa uma função: function nome(parâmetros) … end",
  return: "devolve o resultado e sai da função",
  if: "if condição then … elseif … else … end",
  elseif: "outra condição, testada se as de cima falharam",
  else: "o que fazer se nenhuma condição valeu",
  then: "fecha a condição do if",
  for: "laço: for i = 1, n do … end, ou for i, v in ipairs(lista) do … end",
  while: "repete enquanto a condição for verdadeira",
  repeat: "repeat … until condição: roda pelo menos uma vez",
  until: "condição de parada do repeat",
  do: "abre o corpo do laço",
  end: "fecha o bloco (function, if, for, while, do)",
  break: "sai do laço na hora",
  in: "for k, v in pairs(t): percorre a tabela",
  and: "e lógico: só é verdadeiro se os dois forem",
  or: "ou lógico; também serve de valor padrão: x or 0",
  not: "não lógico: not nil é true",
  nil: "ausência de valor; campo que não existe dá nil",
  true: "verdadeiro",
  false: "falso (só false e nil são falsos em Lua; 0 é verdadeiro)",
};

const TAG_DETALHE: Record<string, string> = {
  class: "anotação: declara um tipo de tabela; as linhas ---@field abaixo são os campos dele",
  field: "anotação: um campo da classe acima, com o tipo (nome? = pode faltar)",
  param: "anotação: o tipo de um parâmetro da função de baixo",
  return: "anotação: o tipo do que a função de baixo devolve",
};
const TIPO_DETALHE: Record<string, string> = {
  number: "número (inteiro ou com vírgula)",
  integer: "número inteiro",
  string: "texto",
  boolean: "true ou false",
  table: "tabela (lista ou dicionário)",
  nil: "ausência de valor",
  any: "qualquer coisa",
};

export interface Sobre {
  /** trecho do código que a caixa descreve */
  inicio: number;
  fim: number;
  titulo: string;
  texto?: string;
  campos?: Campo[];
}

/** O que mostrar sobre o nome na posição `pos` do código. null = nada (espaço, número, texto, nome desconhecido). */
export function sobre(code: string, pos: number, defs = "", libs: BibliotecaDoc[] = []): Sobre | null {
  const ehNome = (c: string | undefined) => !!c && /\w/.test(c);
  if (!ehNome(code[pos])) return null;
  let a = pos;
  let b = pos;
  while (ehNome(code[a - 1])) a--;
  while (ehNome(code[b])) b++;
  const w = code.slice(a, b);
  if (!/^[A-Za-z_]/.test(w)) return null; // número
  // em que token está: comentário e texto só valem para nome de classe nas anotações
  const linhaN = code.slice(0, pos).split("\n").length - 1;
  const col = pos - (code.lastIndexOf("\n", pos - 1) + 1);
  let tipoTok: Tipo = "txt";
  let acc = 0;
  for (const tk of colorir(code)[linhaN] ?? []) {
    if (col < acc + tk.s.length) {
      tipoTok = tk.t;
      break;
    }
    acc += tk.s.length;
  }
  const tipos = lerAnotacoes(defs + "\n" + code);
  const classe = (t: string | undefined) => (t ? tipos.classes.get(semNil(t)) ?? tipos.classes.get(elemento(t) ?? "") : undefined);
  const deClasse = (nome: string): Sobre | null => {
    const cs = tipos.classes.get(nome);
    return cs ? { inicio: a, fim: b, titulo: `classe ${nome}`, texto: cs.length ? "campos:" : "sem campos", campos: cs } : null;
  };
  if (tipoTok === "str" || tipoTok === "num") return null;
  if (tipoTok === "com") return deClasse(w);
  if (tipoTok === "kw") return KW_DETALHE[w] ? { inicio: a, fim: b, titulo: w, texto: KW_DETALHE[w] } : null;
  if (tipoTok === "tag") return TAG_DETALHE[w] ? { inicio: a - 1, fim: b, titulo: `@${w}`, texto: TAG_DETALHE[w] } : null;
  if (tipoTok === "typ" && TIPO_DETALHE[w]) return { inicio: a, fim: b, titulo: w, texto: TIPO_DETALHE[w] };
  // caminho com ponto antes: c.P, f.cargas.P (não confunde com o .. de juntar texto)
  let s = a;
  while (code[s - 1] === "." && code[s - 2] !== "." && ehNome(code[s - 2])) {
    s--;
    while (ehNome(code[s - 1])) s--;
  }
  const caminho = code.slice(s, b);
  const vars = tiposDasVariaveis(code, tipos, libs);
  const lib = libs.find((l) => l.nome === caminho.split(".")[0]);
  if (lib && caminho === lib.nome) return { inicio: a, fim: b, titulo: `biblioteca ${lib.nome}`, texto: lib.resumo };
  if (lib) {
    const f = lib.funcoes.find((x) => x.nome === w), c = lib.constantes.find((x) => x.nome === w);
    if (f) return { inicio: s, fim: b, titulo: f.exemplo, texto: f.descricao, campos: f.params.map((p) => ({ nome: p.nome, opcional: p.opcional, tipo: [p.tipo, p.descricao].filter(Boolean).join(", ") })) };
    if (c) return { inicio: s, fim: b, titulo: caminho, texto: c.descricao };
  }
  const descr = (d: string | undefined) => d?.match(/^(\([^)]*\))\s*(.*)$/);
  if (caminho.includes(".")) {
    const pai = caminho.slice(0, caminho.lastIndexOf("."));
    if (LIBS[pai]) {
      const d = descr(DETALHE[caminho]);
      return { inicio: s, fim: b, titulo: d ? `${caminho}${d[1]}` : caminho, texto: d ? d[2] : DETALHE[caminho] ?? `da biblioteca ${pai}` };
    }
    const tPai = tipoDoCaminho(pai, vars, tipos);
    const cls = tPai ? semNil(tPai) : undefined;
    const campo = cls ? tipos.classes.get(cls)?.find((c) => c.nome === w) : undefined;
    if (!campo) return cls && !cls.endsWith("[]") ? { inicio: s, fim: b, titulo: caminho, texto: `${cls} não tem o campo ${w}: vai dar nil` } : null;
    const sub = classe(campo.tipo);
    return {
      inicio: s,
      fim: b,
      titulo: `${w}: ${campo.tipo}`,
      texto: `campo de ${cls}${campo.opcional ? ", opcional (pode ser nil)" : ""}`,
      campos: sub,
    };
  }
  if (LIBS[w]) return { inicio: a, fim: b, titulo: `biblioteca ${w}`, texto: `${w}.` + LIBS[w].join(", ") };
  if (DETALHE[w]) {
    const d = descr(DETALHE[w]);
    return { inicio: a, fim: b, titulo: d ? `${w}${d[1]}` : w, texto: d ? d[2] : DETALHE[w] };
  }
  const cls = deClasse(w);
  if (cls) return cls;
  const fn = code.match(new RegExp(`\\bfunction\\s+${w}\\s*\\(([^)]*)\\)`));
  if (fn) {
    const antes = (defs + "\n" + code.slice(0, fn.index)).split("\n").reverse();
    const ret = antes.slice(0, antes.findIndex((l, i) => i > 0 && !/^\s*---/.test(l)) + 1).map((l) => l.match(/^\s*---@return\s+(\S+)/)?.[1]).find(Boolean);
    return { inicio: a, fim: b, titulo: `function ${w}(${fn[1].trim()})`, texto: ret ? `devolve ${ret}` : "função do seu código", campos: classe(ret) };
  }
  const tipo = vars.get(w);
  if (tipo) {
    const lista = semNil(tipo).endsWith("[]") || /^table</.test(semNil(tipo));
    return {
      inicio: a,
      fim: b,
      titulo: `${w}: ${tipo}`,
      texto: (tipos.params.has(w) ? "parâmetro" : "variável local") + (lista && classe(tipo) ? `; cada item tem:` : ""),
      campos: classe(tipo),
    };
  }
  if (!nomesDoCodigo(code).includes(w)) return null;
  // sem anotação: o tipo pelo valor com que nasceu (local s = 0 → number)
  const ini = code.match(new RegExp(`\\blocal\\s+${w}\\s*=\\s*(\\S)`))?.[1];
  const lit = ini === undefined ? undefined : /[\d.-]/.test(ini) ? "number" : /["']/.test(ini) ? "string" : ini === "{" ? "table" : undefined;
  return { inicio: a, fim: b, titulo: lit ? `${w}: ${lit}` : w, texto: lit ? "variável local (pelo valor inicial)" : "variável do seu código (tipo não anotado)" };
  return null;
}

// ---------- avisos no estilo do Lua Language Server, pelas anotações e pelo próprio código ----------

export interface Aviso {
  inicio: number;
  fim: number;
  msg: string;
}

const OUTROS_GLOBAIS = ["_G", "_VERSION", "os", "io", "utf8", "coroutine", "debug", "require", "setmetatable", "getmetatable", "rawget", "rawset", "rawequal", "rawlen", "unpack", "load", "dofile", "collectgarbage", "xpcall", "self", "arg"];

/** Quão longe dois nomes estão (edição de letras; só maiúscula/minúscula diferente conta 0,5). */
function distancia(a: string, b: string): number {
  if (a.toLowerCase() === b.toLowerCase()) return a === b ? 0 : 0.5;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/** " Você quis dizer X?" com o nome mais parecido (até 1 letra em nomes curtos, 2 nos outros), ou "". */
const quisDizer = (nome: string, opcoes: Iterable<string>) => {
  let melhor: [number, string] | null = null;
  for (const o of opcoes) {
    if (o === nome) continue;
    const dd = distancia(nome, o);
    if (dd <= (Math.min(nome.length, o.length) <= 3 ? 1 : 2) && (!melhor || dd < melhor[0])) melhor = [dd, o];
  }
  return melhor ? ` Você quis dizer ${melhor[1]}?` : "";
};

/**
 * Avisos sem rodar o código: nome que não existe (erro de digitação), variável global sem querer,
 * campo que a classe não tem, lista usada como se fosse um objeto, tabela devolvida sem um campo do
 * ---@return, função sem return e local que nunca é usada. Na dúvida, não avisa.
 */
export function avisos(code: string, defs = "", libs: BibliotecaDoc[] = []): Aviso[] {
  type T = { s: string; i: number; nome: boolean };
  const toks: T[] = [];
  for (const m of code.matchAll(RE)) {
    if (m[1] || m[3] || /^\s+$/.test(m[0])) continue; // comentário e espaço (texto e número ficam, sem ser nome)
    toks.push({ s: m[0], i: m.index!, nome: !!m[8] && !KEYWORDS.includes(m[8]) });
  }
  const out: Aviso[] = [];
  const add = (t: T, msg: string, fim = t.i + t.s.length) => out.push({ inicio: t.i, fim, msg });
  const tipos = lerAnotacoes(defs + "\n" + code);
  const vars = tiposDasVariaveis(code, tipos, libs);
  const doCodigo = nomesDoCodigo(code);
  const declarados = new Set([...doCodigo, ...GLOBAIS, ...OUTROS_GLOBAIS, ...libs.map((l) => l.nome)]);
  const membro = (k: number) => (toks[k - 1]?.s === "." && toks[k - 2]?.s !== ".") || toks[k - 1]?.s === ":";
  const atribui = (k: number) => toks[k + 1]?.s === "=" && toks[k + 2]?.s !== "=";
  // profundidade de { } em cada token: dentro de tabela, `nome =` é chave, não variável
  const prof: number[] = [];
  let d = 0;
  for (const t of toks) {
    if (t.s === "}") d--;
    prof.push(d);
    if (t.s === "{") d++;
  }
  const chave = (k: number) => prof[k] > 0 && atribui(k) && ["{", ",", ";"].includes(toks[k - 1]?.s ?? "");
  const usos = new Map<string, number>();
  for (let k = 0; k < toks.length; k++) if (toks[k].nome && !membro(k) && !chave(k)) usos.set(toks[k].s, (usos.get(toks[k].s) ?? 0) + 1);
  const globaisAtribuidas = new Set(toks.filter((t, k) => t.nome && !membro(k) && !chave(k) && atribui(k) && !declarados.has(t.s)).map((t) => t.s));

  const avisadas = new Set<string>();
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (!t.nome || chave(k)) continue;
    if (membro(k)) {
      if (toks[k - 1].s === ":") continue;
      // caminho a.b.c até este nome
      let j = k;
      while (toks[j - 1]?.s === "." && toks[j - 2]?.nome) j -= 2;
      const caminho = toks.slice(j, k + 1).map((x) => x.s).join("");
      const pai = caminho.slice(0, caminho.lastIndexOf("."));
      if (LIBS[pai]) {
        if (!LIBS[pai].includes(t.s)) add(t, `${pai} não tem ${t.s}.${quisDizer(t.s, LIBS[pai])}`);
        continue;
      }
      const lib = libs.find((l) => l.nome === pai && !doCodigo.includes(pai));
      if (lib) {
        const tem = [...lib.funcoes, ...lib.constantes].map((f) => f.nome);
        if (!tem.includes(t.s) && !atribui(k)) add(t, `${pai} não tem ${t.s}.${quisDizer(t.s, tem)}`);
        continue;
      }
      const tp = tipoDoCaminho(pai, vars, tipos);
      if (!tp) continue;
      const u = semNil(tp);
      if (u.endsWith("[]")) {
        add(t, `${pai} é uma lista (${u}): pegue um item primeiro, ${pai}[i].${t.s}, ou percorra com for.`);
        continue;
      }
      const cls = tipos.classes.get(u);
      if (cls && !cls.some((c) => c.nome === t.s))
        add(t, `${u} não tem o campo ${t.s} (tem ${cls.map((c) => c.nome).join(", ")}).${quisDizer(t.s, cls.map((c) => c.nome))}`);
      continue;
    }
    if (atribui(k) && toks[k + 2]?.s !== "require" && (Object.hasOwn(LIBS, t.s) || libs.some((l) => l.nome === t.s))) {
      add(t, `${t.s} já é uma biblioteca: use outro nome, senão ela some.`);
      continue;
    }
    if (declarados.has(t.s)) continue;
    if (globaisAtribuidas.has(t.s)) {
      if (atribui(k) && !avisadas.has(t.s)) {
        avisadas.add(t.s);
        add(t, `${t.s} vira variável global: faltou local?`);
      }
      continue;
    }
    if (!avisadas.has(t.s)) {
      avisadas.add(t.s);
      add(t, `${t.s} não existe aqui.${quisDizer(t.s, [...doCodigo, ...libs.map((l) => l.nome)]) || " Erro de digitação, ou faltou criar com local?"}`);
    }
  }

  // local criada e nunca usada
  for (let k = 0; k < toks.length; k++) {
    if (toks[k].s !== "local") continue;
    let j = k + 1;
    if (toks[j]?.s === "function") j++;
    for (; toks[j]?.nome; j += 2) {
      const n = toks[j];
      if (!n.s.startsWith("_") && usos.get(n.s) === 1) add(n, `${n.s} é criada e nunca usada.`);
      if (toks[j + 1]?.s !== ",") break;
    }
  }

  // tabela devolvida contra o ---@return da função em que está; função sem return
  const retornos = new Map<string, string>(); // função → tipo de retorno anotado
  const linhas = (defs + "\n" + code).split("\n");
  linhas.forEach((l, n) => {
    const f = l.match(/^\s*(?:local\s+)?function\s+([A-Za-z_][\w.]*)\s*\(/);
    if (!f) return;
    for (let m = n - 1; m >= 0 && /^\s*---/.test(linhas[m]); m--) {
      const r = linhas[m].match(/^\s*---@return\s+(\S+)/);
      if (r) retornos.set(f[1], r[1]);
    }
  });
  // cada return pertence à função aberta mais interna: function/if/do/repeat abrem, end/until fecham
  const pilha: { nome?: string; nivel: number }[] = [];
  let nivel = 0;
  const temReturn = new Set<string>();
  const declaradas: T[] = [];
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (t.s === "function") {
      const nome = toks[k + 1]?.nome ? toks[k + 1].s : undefined; // anônima: function(p, q)
      if (nome) declaradas.push(toks[k + 1]);
      pilha.push({ nome, nivel: nivel++ });
    } else if (t.s === "if" || t.s === "do" || t.s === "repeat") nivel++;
    else if (t.s === "end" || t.s === "until") {
      nivel--;
      if (pilha.at(-1)?.nivel === nivel) pilha.pop();
    }
    const funcAtual = pilha.at(-1)?.nome;
    if (t.s !== "return" || !funcAtual) continue;
    temReturn.add(funcAtual);
    const tipo = retornos.get(funcAtual);
    const cls = tipo ? tipos.classes.get(semNil(tipo)) : undefined;
    if (!cls || toks[k + 1]?.s !== "{") continue;
    const chaves: T[] = [];
    let q = k + 2;
    for (; q < toks.length && prof[q] > prof[k]; q++) if (prof[q] === prof[k] + 1 && toks[q].nome && chave(q)) chaves.push(toks[q]);
    if (chaves.length === 0 && toks[k + 2]?.s !== "}") continue; // lista ou tabela montada de outro jeito
    const nomeCls = semNil(tipo!);
    for (const c of chaves)
      if (!cls.some((x) => x.nome === c.s)) add(c, `${nomeCls} não tem o campo ${c.s} (tem ${cls.map((x) => x.nome).join(", ")}).${quisDizer(c.s, cls.map((x) => x.nome))}`);
    const faltam = cls.filter((x) => !x.opcional && !chaves.some((c) => c.s === x.nome)).map((x) => x.nome);
    if (faltam.length) add(t, `Falta${faltam.length > 1 ? "m" : ""} ${faltam.join(", ")} na tabela devolvida (${nomeCls}, pelo ---@return).`);
  }
  for (const f of declaradas) {
    const tipo = retornos.get(f.s);
    if (tipo && tipo !== "nil" && !temReturn.has(f.s)) add(f, `${f.s} devia devolver ${tipo} (---@return), mas não tem return.`);
  }
  return out.sort((a, b) => a.inicio - b.inicio);
}
