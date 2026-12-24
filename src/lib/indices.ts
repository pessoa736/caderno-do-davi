// "I_x" vira I com x embaixo, e "e^(−x²)" vira e com −x² em cima, em qualquer texto do site: parágrafo, alternativa,
// rótulo do mapa mental. O conteúdo é escrito como se digita, e a letra continua a do texto, igual ao resto da expressão;
// fórmula de verdade (fração, integral com limites) vai em $...$, pelo KaTeX.

/**
 * Marcas de uma linha: 1 fórmula, 2 negrito, 3 e 4 itálico (o que vem antes do * e o texto), 5 código.
 * O itálico só vale com o * solto por fora e colado por dentro: "σ*2s² π*2p⁴" e "V* e Q*" ficam como estão.
 */
export const MARCAS = /\$([^$\n]+?)\$|\*\*(.+?)\*\*|(?:^|(?=[\s("“—]))([\s("“—]?)\*([^\s*](?:[^*]*[^\s*])?)\*(?![A-Za-zÀ-ú0-9(])|`(.+?)`/g;

export interface Parte {
  t: string;
  pos?: "sub" | "sup";
}

const L = "A-Za-z\\u00C0-\\u024F\\u0370-\\u03FF"; // letras, com acento e gregas
const PAR = "\\((?:[^()]|\\([^()]*\\))+\\)"; // (n−1), (1/(2n)): os parênteses de fora só agrupam
// 1: base (até 3 letras: x, Ī, ΣM, hm, ∫; ou o fim de um grupo: ")", "]") e 2: índice | 3: expoente
const RE = new RegExp(
  `([${L}∫∂\\u0304]{1,3}|[)\\]])_(\\{[^{}]+\\}|${PAR}|[${L}0-9∥⊥]+(?:,[a-zà-ú]+)?)` + `|\\^(${PAR}|[−+-]?\\d+(?:,\\d+)?|∞|Δ?[${L}](?![${L}]))`,
  "g",
);
const semPar = (t: string) => t.replace(/^\((.*)\)$/, "$1").replace(/^\{(.*)\}$/, "$1");
const LETRA = new RegExp(`[${L}_]`);

/** Separa os índices e expoentes do texto. Nome de programa (AS_PATH, zero_grad) não é índice e passa inteiro. */
export function partes(texto: string): Parte[] {
  if (!/[_^]/.test(texto)) return [{ t: texto }];
  const out: Parte[] = [];
  let fim = 0;
  const poe = (t: string, pos?: Parte["pos"]) => t && out.push(pos ? { t, pos } : { t });
  RE.lastIndex = 0;
  for (let m = RE.exec(texto); m; m = RE.exec(texto)) {
    const antes = m.index ? texto[m.index - 1] : " ";
    if (m[3] !== undefined) {
      if (/\s/.test(antes)) continue; // "^" solto, sem base
      poe(texto.slice(fim, m.index));
      poe(semPar(m[3]), "sup");
    } else {
      if ((LETRA.test(antes) && LETRA.test(m[1])) || /^[A-Z]{2,}$/.test(m[1])) continue;
      poe(texto.slice(fim, m.index) + m[1]);
      poe(semPar(m[2]), "sub");
    }
    fim = m.index + m[0].length;
  }
  poe(texto.slice(fim));
  return out;
}

/** O texto sem marca nenhuma, para onde não dá para desenhar: descrição da página, título de janela. */
export const semMarcas = (t: string) =>
  partes(t.replace(new RegExp(MARCAS), (_, tex, b, antes, i, c) => tex ?? b ?? (i !== undefined ? (antes ?? "") + i : c)))
    .map((p) => p.t)
    .join("");
