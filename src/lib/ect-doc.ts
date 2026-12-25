// O que cada biblioteca do playground tem, lido dos comentários do próprio código dela (src/lua/ect/*.lua).
// A mesma leitura alimenta as sugestões do editor, a lista de funções da página e o `npm test`.

export interface ParamDoc {
  nome: string;
  tipo: string;
  opcional: boolean;
  descricao: string;
}
export interface FuncaoDoc {
  nome: string;
  descricao: string;
  params: ParamDoc[];
  retorno?: string;
  /** uma chamada pronta: é o que se mostra como assinatura e o que se põe no código */
  exemplo: string;
  /** linhas que a chamada pronta precisa antes dela, como a que cria a rede g */
  antes: string[];
}
export interface ConstanteDoc {
  nome: string;
  descricao: string;
}
export interface BibliotecaDoc {
  nome: string;
  /** a primeira frase do comentário no topo do arquivo */
  resumo: string;
  funcoes: FuncaoDoc[];
  constantes: ConstanteDoc[];
  /** as anotações ---@class, para o editor saber que campos tem o que a função devolve */
  classes: string;
}

export function lerBiblioteca(nome: string, fonte: string): BibliotecaDoc {
  const ls = fonte.split("\n");
  const doc: BibliotecaDoc = { nome, resumo: "", funcoes: [], constantes: [], classes: "" };
  doc.resumo = (ls[0].match(/^-- ect\.\w+: (.*)$/)?.[1] ?? "").replace(/\.$/, "");
  let bloco: string[] = []; // as linhas `---` logo acima
  let comentario = ""; // a linha `--` logo acima
  for (const l of ls) {
    if (/^---/.test(l)) {
      bloco.push(l);
      continue;
    }
    if (bloco[0]?.startsWith("---@class")) doc.classes += bloco.join("\n") + "\n\n";
    const f = l.match(new RegExp(`^function ${nome}\\.(\\w+)\\(`));
    const c = l.match(new RegExp(`^${nome}\\.(\\w+)\\s*=\\s*(?:[^-]|-(?!-))*(?:--\\s*(.*))?$`));
    if (f) {
      const fn: FuncaoDoc = { nome: f[1], descricao: "", params: [], exemplo: "", antes: [] };
      const texto: string[] = [];
      for (const b of bloco) {
        const p = b.match(/^---@param\s+(\w+)(\??)\s+(\S+)\s*(.*)$/);
        const r = b.match(/^---@return\s+(.+)$/);
        const e = b.match(/^---@exemplo\s+(.+)$/);
        const a = b.match(/^---@antes\s+(.+)$/);
        if (p) fn.params.push({ nome: p[1], opcional: p[2] === "?", tipo: p[3], descricao: p[4] });
        else if (r) fn.retorno = r[1].trim();
        else if (e) fn.exemplo = e[1].trim();
        else if (a) fn.antes.push(a[1].trim());
        else if (!/^---@/.test(b)) texto.push(b.replace(/^---\s?/, ""));
      }
      fn.descricao = texto.join(" ").trim();
      doc.funcoes.push(fn);
    } else if (c) doc.constantes.push({ nome: c[1], descricao: (c[2] ?? comentario).trim() });
    bloco = [];
    comentario = l.match(/^--\s+(.*)$/)?.[1] ?? "";
  }
  return doc;
}

export const lerBibliotecas = (fontes: Record<string, string>): BibliotecaDoc[] => Object.entries(fontes).filter(([n]) => n !== "base").map(([n, f]) => lerBiblioteca(n, f));

/**
 * O que o botão "Usar" põe no programa: o que dá para mostrar vira print, o que se guarda ganha um nome, e antes vem o que
 * a chamada precisa, se `declarados` ainda não tem.
 */
export function linhasDeUso(f: FuncaoDoc, declarados: string[] = []): string {
  const antes = f.antes.filter((l) => {
    const nomes = (l.match(/^local\s+([\w\s,]+?)\s*=/)?.[1] ?? "").split(",").map((n) => n.trim()).filter((n) => n !== "_");
    return !nomes.length || !nomes.every((n) => declarados.includes(n));
  });
  const r = f.retorno?.split(",")[0].trim();
  const linha = !r ? f.exemplo : /^(number|string|Vetor)$/.test(r) ? `print(${f.exemplo})` : `local ${r === "function" ? "f" : "r"} = ${f.exemplo}`;
  return [...antes, linha].join("\n");
}

/** Alinha as colunas do que saiu com `print(a, b)`: linhas seguidas com a mesma quantidade de tabulações viram tabela. */
export function alinhar(texto: string): string {
  const linhas = texto.split("\n").map((l) => l.split("\t"));
  for (let i = 0; i < linhas.length; ) {
    let j = i + 1;
    while (j < linhas.length && linhas[j].length === linhas[i].length) j++;
    const grupo = linhas.slice(i, j);
    for (let c = 0; c < linhas[i].length - 1; c++) {
      const larg = Math.max(...grupo.map((l) => [...l[c]].length));
      for (const l of grupo) l[c] += " ".repeat(larg - [...l[c]].length + 2);
    }
    i = j;
  }
  return linhas.map((l) => l.join("")).join("\n");
}
