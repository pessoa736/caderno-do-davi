// Largura de cada letra da IBM Plex Sans (peso 400), em em, medida no arquivo da fonte.
// Serve para quebrar rótulo de SVG antes de desenhar: no servidor não há tela para medir.
// Número e sinal têm todos 0,6; quem não está na lista também conta 0,6.
import { partes } from "./indices.ts";

const GRUPOS: [number, string][] = [
  [0.24, "' ′"],
  [0.25, "ijí"],
  [0.27, "l,."],
  [0.28, "!"],
  [0.29, ":;"],
  [0.31, "|"],
  [0.32, "f[]"],
  [0.33, "·"],
  [0.34, "(){}"],
  [0.35, "t"],
  [0.37, "r"],
  [0.38, "/\\"],
  [0.4, "IÍ-"],
  [0.42, "\"″"],
  [0.43, "ζ"],
  [0.45, "*"],
  [0.46, "zξ"],
  [0.47, "°"],
  [0.48, "?τ"],
  [0.49, "sv"],
  [0.5, "cyLçγχ"],
  [0.51, "xJλν"],
  [0.52, "ε"],
  [0.53, "agkáâãà"],
  [0.55, "eéêρ"],
  [0.56, "oFóôõ_δθ"],
  [0.57, "hnuTúüΣη"],
  [0.58, "bdpqESZÉÊσβμ"],
  [0.59, "Y–"],
  [0.61, "PVX"],
  [0.62, "CÇπ"],
  [0.63, "K"],
  [0.64, "ARÁÂÃÀαΔ"],
  [0.65, "B"],
  [0.67, "D"],
  [0.68, "UÚ"],
  [0.69, "G&"],
  [0.71, "HNOQÓÔÕ#φ"],
  [0.72, "Ω"],
  [0.73, "ψ"],
  [0.74, "ω"],
  [0.77, "w"],
  [0.8, "…"],
  [0.81, "M"],
  [0.87, "m"],
  [0.89, "W@"],
  [0.93, "%"],
  [0.95, "←→⇌⇒"], // fora do recorte da fonte que o site baixa: quem desenha é a fonte do aparelho, mais larga
];
const LARGURA = new Map(GRUPOS.flatMap(([w, letras]) => [...letras].map((c) => [c, w] as const)));

/** O índice e o expoente saem neste tamanho, em relação à letra do texto. */
export const REDUZ = 0.75;

const soma = (s: string) => [...s].reduce((t, c) => t + (LARGURA.get(c) ?? 0.6), 0);

/** Largura aproximada de um texto em px, no tamanho de letra dado, já com I_x e e^(x) desenhados como índice e expoente. */
export const larguraTexto = (s: string, px: number) => partes(s).reduce((t, p) => t + soma(p.t) * (p.pos ? REDUZ : 1), 0) * px;

/** Quebra nos espaços para caber em `max` px. Palavra maior que `max` fica sozinha na linha, e quem desenha a aperta. */
export function quebrar(texto: string, max: number, px: number): string[] {
  const linhas: string[] = [];
  let atual = "";
  for (const palavra of texto.split(" ")) {
    const junto = atual ? `${atual} ${palavra}` : palavra;
    if (atual && larguraTexto(junto, px) > max) {
      linhas.push(atual);
      atual = palavra;
    } else atual = junto;
  }
  if (atual) linhas.push(atual);
  return linhas;
}
