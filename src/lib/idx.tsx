import { Children, Fragment, type ReactNode } from "react";
import { partes } from "./indices";
import { REDUZ } from "./largura-texto";

// Desenha o que src/lib/indices.ts separa. Fica fora do md.tsx para a simulação não puxar o KaTeX junto.

/** Texto sem marcação, com os índices embaixo (I_x) e os expoentes em cima (e^(−x²)). */
export function comIndices(t: string, key: string): ReactNode {
  const ps = partes(t);
  if (ps.length === 1 && !ps[0].pos) return t;
  return <Fragment key={key}>{ps.map((p, i) => (p.pos === "sub" ? <sub key={i}>{p.t}</sub> : p.pos === "sup" ? <sup key={i}>{p.t}</sup> : p.t))}</Fragment>;
}

/** Só índices e expoentes, no texto de um componente: rótulo de simulação, legenda. O que não é texto passa igual. */
export function Idx({ children }: { children: ReactNode }) {
  return <>{Children.map(children, (c) => (typeof c === "string" ? comIndices(c, "i") : c))}</>;
}

/** O mesmo dentro de <text>, em SVG, que não tem <sub>: o desvio de um pedaço é desfeito no seguinte. `px` é a letra do texto. */
export function IdxSvg({ texto, px }: { texto: string; px: number }) {
  let antes = 0;
  return partes(texto).map((p, i) => {
    const y = p.pos === "sub" ? px * 0.25 : p.pos === "sup" ? -px * 0.35 : 0;
    const dy = y - antes;
    antes = y;
    return dy || p.pos ? (
      <tspan key={i} dy={dy} style={p.pos ? { fontSize: px * REDUZ } : undefined}>
        {p.t}
      </tspan>
    ) : (
      p.t
    );
  });
}
