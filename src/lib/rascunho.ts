// Geometria do rascunho (quadro de desenho para fazer contas com caneta ou mouse). Funções puras: o npm test confere.
// Coordenadas de "mundo": o quadro é infinito; a vista diz onde ele aparece na tela: tela = mundo·z + (x, y).

export type Pt = [number, number, number]; // x, y, pressão de 0 a 1
export type Cor = "tinta" | "vermelho" | "azul" | "verde" | "ocre";
export type TipoForma = "linha" | "seta" | "retangulo" | "elipse";
export interface Traco {
  id: number;
  tipo: "caneta" | "marca";
  cor: Cor;
  largura: number;
  pts: Pt[];
}
export interface Forma {
  id: number;
  tipo: TipoForma;
  cor: Cor;
  largura: number;
  a: [number, number];
  b: [number, number];
}
export type Elemento = Traco | Forma;
export const ehTraco = (el: Elemento): el is Traco => el.tipo === "caneta" || el.tipo === "marca";

export interface Vista {
  x: number;
  y: number;
  z: number;
}

export const ZMIN = 0.2;
export const ZMAX = 8;

export const paraMundo = (v: Vista, sx: number, sy: number): [number, number] => [(sx - v.x) / v.z, (sy - v.y) / v.z];

/** Zoom por um fator mantendo parado o ponto de tela (sx, sy): o que está sob o cursor fica sob o cursor. */
export function zoomEm(v: Vista, fator: number, sx: number, sy: number): Vista {
  const z = Math.min(ZMAX, Math.max(ZMIN, v.z * fator));
  const [wx, wy] = paraMundo(v, sx, sy);
  return { x: sx - wx * z, y: sy - wy * z, z };
}

/**
 * Pinça com dois dedos: a vista que leva o ponto do mundo que estava sob o meio dos dedos (m0, na vista v0)
 * para o meio atual (m1), com o zoom multiplicado pela razão entre as distâncias dos dedos.
 */
export function pinca(v0: Vista, m0: [number, number], d0: number, m1: [number, number], d1: number): Vista {
  const z = Math.min(ZMAX, Math.max(ZMIN, (v0.z * d1) / Math.max(d0, 1)));
  const [wx, wy] = paraMundo(v0, m0[0], m0[1]);
  return { x: m1[0] - wx * z, y: m1[1] - wy * z, z };
}

/** Largura da caneta num ponto: a pressão afina ou engrossa o traço entre 35 % e 100 % da largura escolhida. */
export const larguraNa = (largura: number, p: number) => largura * (0.35 + 0.65 * Math.min(1, Math.max(0, p)));

/** Área com sinal (fórmula do laço); serve para orientar todos os pedaços do traço no mesmo sentido. */
export function area(pol: [number, number][]): number {
  let s = 0;
  for (let i = 0; i < pol.length; i++) {
    const [x1, y1] = pol[i];
    const [x2, y2] = pol[(i + 1) % pol.length];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
}

/**
 * Quadriláteros que ligam pontos vizinhos do traço, cada um com a largura dos seus dois pontos, todos com área
 * positiva. Junto com um círculo em cada ponto, a união dá o traço com junções redondas; com tudo no mesmo sentido,
 * a regra "nonzero" preenche a união sem buracos.
 */
export function quadsDoTraco(pts: Pt[], largura: number): [number, number][][] {
  const out: [number, number][][] = [];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0, p0] = pts[i - 1];
    const [x1, y1, p1] = pts[i];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 1e-9) continue;
    const nx = -(y1 - y0) / len;
    const ny = (x1 - x0) / len;
    const r0 = larguraNa(largura, p0) / 2;
    const r1 = larguraNa(largura, p1) / 2;
    const q: [number, number][] = [
      [x0 + nx * r0, y0 + ny * r0],
      [x1 + nx * r1, y1 + ny * r1],
      [x1 - nx * r1, y1 - ny * r1],
      [x0 - nx * r0, y0 - ny * r0],
    ];
    out.push(area(q) < 0 ? q.reverse() : q);
  }
  return out;
}

/** Distância do ponto (px, py) ao segmento ab. */
export function distSeg(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const L2 = dx * dx + dy * dy;
  const t = L2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Pontas da cabeça da seta a → b. */
export function cabeca(a: [number, number], b: [number, number], tam: number): [[number, number], [number, number]] {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const ab = 0.5; // ~28°
  return [
    [b[0] - tam * Math.cos(ang - ab), b[1] - tam * Math.sin(ang - ab)],
    [b[0] - tam * Math.cos(ang + ab), b[1] - tam * Math.sin(ang + ab)],
  ];
}

/** Segmentos que desenham a forma (a elipse vira um polígono de 48 lados). */
export function segmentosDaForma(f: Forma): [number, number][] {
  const [x0, y0] = f.a;
  const [x1, y1] = f.b;
  if (f.tipo === "linha" || f.tipo === "seta") return [f.a, f.b];
  if (f.tipo === "retangulo") return [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const rx = Math.abs(x1 - x0) / 2;
  const ry = Math.abs(y1 - y0) / 2;
  return Array.from({ length: 49 }, (_, i) => [cx + rx * Math.cos((i * Math.PI) / 24), cy + ry * Math.sin((i * Math.PI) / 24)] as [number, number]);
}

/** A borracha de raio r, no ponto (x, y) do mundo, encosta no elemento? */
export function encosta(el: Elemento, x: number, y: number, r: number): boolean {
  if (ehTraco(el)) {
    const meia = el.largura / 2; // largura máxima do traço (a caneta afina com pouca pressão)
    const p = el.pts;
    if (p.length === 1) return Math.hypot(x - p[0][0], y - p[0][1]) <= r + meia;
    for (let i = 1; i < p.length; i++) if (distSeg(x, y, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]) <= r + meia) return true;
    return false;
  }
  const s = segmentosDaForma(el);
  for (let i = 1; i < s.length; i++) if (distSeg(x, y, s[i - 1][0], s[i - 1][1], s[i][0], s[i][1]) <= r + el.largura / 2) return true;
  return false;
}

/** Caixa que contém todos os elementos, com folga; null se o quadro está vazio. */
export function caixa(els: Elemento[], folga = 0): { x0: number; y0: number; x1: number; y1: number } | null {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const el of els) {
    const pts: [number, number][] = ehTraco(el) ? el.pts.map((p) => [p[0], p[1]]) : [el.a, el.b];
    for (const [x, y] of pts) {
      x0 = Math.min(x0, x - el.largura);
      y0 = Math.min(y0, y - el.largura);
      x1 = Math.max(x1, x + el.largura);
      y1 = Math.max(y1, y + el.largura);
    }
  }
  return Number.isFinite(x0) ? { x0: x0 - folga, y0: y0 - folga, x1: x1 + folga, y1: y1 + folga } : null;
}

/** Histórico de desfazer/refazer por fotografias: cada passo guarda a lista inteira (os elementos são compartilhados). */
export interface Historia {
  atual: Elemento[];
  antes: Elemento[][];
  depois: Elemento[][];
}
export const historiaVazia = (): Historia => ({ atual: [], antes: [], depois: [] });
export const fazer = (h: Historia, novo: Elemento[]): Historia => ({ atual: novo, antes: [...h.antes, h.atual].slice(-200), depois: [] });
export const desfazer = (h: Historia): Historia => (h.antes.length ? { atual: h.antes[h.antes.length - 1], antes: h.antes.slice(0, -1), depois: [h.atual, ...h.depois] } : h);
export const refazer = (h: Historia): Historia => (h.depois.length ? { atual: h.depois[0], antes: [...h.antes, h.atual], depois: h.depois.slice(1) } : h);
