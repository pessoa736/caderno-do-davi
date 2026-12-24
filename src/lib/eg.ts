// Contas das simulações de Expressão Gráfica: vistas de uma peça feita de cubinhos, pontos em perspectiva
// e cortes de peças de revolução. Tudo puro, para o npm test conferir contra valores feitos à mão.

// ---------- 1) Vistas ortográficas ----------
// Eixos da peça: x = largura (→), y = profundidade (0 é a frente), z = altura (0 é a base).
export interface Peca {
  id: string;
  nome: string;
  n: [number, number, number];
  cheio: (x: number, y: number, z: number) => boolean;
}
export const pecas: Peca[] = [
  { id: "canto", nome: "canto recortado", n: [6, 4, 4], cheio: (x, y, z) => !(x >= 3 && y < 2 && z >= 2) },
  { id: "ele", nome: "L", n: [6, 4, 4], cheio: (x, _y, z) => z < 1 || x < 2 },
  { id: "canal", nome: "canal escondido", n: [6, 4, 4], cheio: (x, y, z) => !(z >= 2 && y >= 1 && y < 3 && x >= 2) },
  { id: "furo", nome: "furo quadrado", n: [6, 4, 3], cheio: (x, y) => !(x >= 2 && x < 4 && y >= 1 && y < 3) },
  { id: "escada", nome: "escada", n: [6, 4, 3], cheio: (x, _y, z) => z <= 2 - Math.floor(x / 2) },
];

export const cheia = (p: Peca, x: number, y: number, z: number) =>
  x >= 0 && y >= 0 && z >= 0 && x < p.n[0] && y < p.n[1] && z < p.n[2] && p.cheio(x, y, z);

export type NomeVista = "frontal" | "superior" | "esquerda" | "direita";
export interface Linha { x1: number; y1: number; x2: number; y2: number; oculta: boolean }
export interface Vista { w: number; h: number; linhas: Linha[] }

/** Para cada vista: tamanho e como sair de (u, v, fundo) para os eixos da peça. v cresce para cima. */
function olhar(p: Peca, v: NomeVista): { w: number; h: number; d: number; em: (u: number, t: number, f: number) => boolean } {
  const [nx, ny, nz] = p.n;
  if (v === "frontal") return { w: nx, h: nz, d: ny, em: (u, t, f) => cheia(p, u, f, t) };
  if (v === "superior") return { w: nx, h: ny, d: nz, em: (u, t, f) => cheia(p, u, t, nz - 1 - f) };
  if (v === "esquerda") return { w: ny, h: nz, d: nx, em: (u, t, f) => cheia(p, f, ny - 1 - u, t) };
  return { w: ny, h: nz, d: nx, em: (u, t, f) => cheia(p, nx - 1 - f, u, t) };
}

/** Classifica a divisa entre duas colunas de cubinhos vizinhas, da mais perto à mais longe de quem olha. */
function divisa(a: boolean[], b: boolean[]): "visivel" | "oculta" | null {
  const fa = a.indexOf(true), fb = b.indexOf(true);
  if (fa !== fb) return "visivel"; // uma superfície está na frente da outra: há um degrau
  if (fa < 0) return null;
  for (let f = fa + 1; f <= a.length; f++) {
    const q = [a[f - 1], b[f - 1], a[f] ?? false, b[f] ?? false];
    const cheios = q.filter(Boolean).length;
    if (cheios === 1 || cheios === 3 || (cheios === 2 && q[0] === q[3])) return "oculta"; // aresta atrás do material
  }
  return null;
}

/** Linhas da vista: contínuas onde a aresta é visível, tracejadas onde está escondida (a visível tem prioridade). */
export function vista(p: Peca, nome: NomeVista): Vista {
  const o = olhar(p, nome);
  const col = (u: number, t: number) => Array.from({ length: o.d }, (_, f) => u >= 0 && t >= 0 && u < o.w && t < o.h && o.em(u, t, f));
  const linhas: Linha[] = [];
  const junta = (n: number, tipo: (i: number) => "visivel" | "oculta" | null, faz: (i0: number, i1: number, oculta: boolean) => void) => {
    for (let i = 0; i < n; ) {
      const t = tipo(i);
      let j = i + 1;
      while (j < n && tipo(j) === t) j++;
      if (t) faz(i, j, t === "oculta");
      i = j;
    }
  };
  for (let u = 0; u <= o.w; u++) junta(o.h, (t) => divisa(col(u - 1, t), col(u, t)), (a, b, oculta) => linhas.push({ x1: u, y1: a, x2: u, y2: b, oculta }));
  for (let t = 0; t <= o.h; t++) junta(o.w, (u) => divisa(col(u, t - 1), col(u, t)), (a, b, oculta) => linhas.push({ x1: a, y1: t, x2: b, y2: t, oculta }));
  return { w: o.w, h: o.h, linhas };
}

export type Lado = "frente" | "cima" | "esquerda" | "direita" | "tras";
export interface Face { lado: Lado; pontos: [number, number][]; arestas: [[number, number], [number, number]][]; fundo: number }

/** Faces visíveis em projeção paralela, já em ordem de pintura. `giro` e `alto` em graus; giro 0 = de frente. */
export function faces3d(p: Peca, giro: number, alto: number): Face[] {
  const g = (giro * Math.PI) / 180, e = (alto * Math.PI) / 180;
  const [nx, ny, nz] = p.n;
  // gira em torno da vertical e inclina: X para a direita, Y para cima, F = distância de quem olha
  const proj = (x: number, y: number, z: number): [number, number, number] => {
    const a = x - nx / 2, b = y - ny / 2, c = z - nz / 2;
    const X = a * Math.cos(g) + b * Math.sin(g), Y = -a * Math.sin(g) + b * Math.cos(g);
    return [X, c * Math.cos(e) + Y * Math.sin(e), Y * Math.cos(e) - c * Math.sin(e)];
  };
  // normal, quatro cantos e, para cada lado, o vizinho no plano da face
  const tipos: { lado: Lado; n: [number, number, number]; c: [number, number, number][] }[] = [
    { lado: "frente", n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { lado: "tras", n: [0, 1, 0], c: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]] },
    { lado: "esquerda", n: [-1, 0, 0], c: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]] },
    { lado: "direita", n: [1, 0, 0], c: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
    { lado: "cima", n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
  ];
  const out: Face[] = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) {
    if (!cheia(p, x, y, z)) continue;
    for (const { lado, n, c } of tipos) {
      if (cheia(p, x + n[0], y + n[1], z + n[2])) continue;
      const o0 = proj(0, 0, 0), o1 = proj(n[0], n[1], n[2]);
      if (o1[2] - o0[2] > -1e-9) continue; // a face está de costas para quem olha
      const q = c.map(([i, j, k]) => proj(x + i, y + j, z + k));
      const arestas: Face["arestas"] = [];
      for (let i = 0; i < 4; i++) {
        const A = c[i], B = c[(i + 1) % 4];
        // direção para fora da face através do lado AB: do centro da face ao meio do lado
        const v = [0, 1, 2].map((k) => (A[k] + B[k]) / 2 - (c[0][k] + c[2][k]) / 2).map((t) => Math.round(2 * t));
        const continua = cheia(p, x + v[0], y + v[1], z + v[2]) && !cheia(p, x + v[0] + n[0], y + v[1] + n[1], z + v[2] + n[2]);
        if (!continua) arestas.push([[q[i][0], q[i][1]], [q[(i + 1) % 4][0], q[(i + 1) % 4][1]]]);
      }
      out.push({ lado, pontos: q.map(([X, Y]) => [X, Y]), arestas, fundo: q.reduce((s, r) => s + r[2], 0) / 4 });
    }
  }
  return out.sort((a, b) => b.fundo - a.fundo);
}

// ---------- 2) Perspectivas ----------
export type Metodo = "desenho" | "projecao" | "cavaleira";
/** Fator da projeção isométrica verdadeira. */
export const K_ISO = Math.sqrt(2 / 3);

/** Ponto da peça (largura, profundidade, altura) no papel, em mm; Y para cima. */
export function noPapel(m: Metodo, x: number, y: number, z: number, angulo = 45, fator = 0.5): [number, number] {
  if (m === "cavaleira") {
    const a = (angulo * Math.PI) / 180;
    return [x + fator * y * Math.cos(a), z + fator * y * Math.sin(a)];
  }
  const k = m === "projecao" ? K_ISO : 1;
  const c = Math.sqrt(3) / 2;
  return [k * c * (x - y), k * (0.5 * (x + y) + z)];
}
export const distPapel = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Eixo maior e eixo menor da curva que um círculo de diâmetro d vira na face da frente. */
export function eixosCirculo(m: Metodo, d: number): [number, number] {
  const ps = Array.from({ length: 720 }, (_, i) => {
    const t = (i * Math.PI) / 720;
    return 2 * distPapel(noPapel(m, 0, 0, 0), noPapel(m, (d / 2) * Math.cos(t), 0, (d / 2) * Math.sin(t)));
  });
  return [Math.max(...ps), Math.min(...ps)];
}

// ---------- 3) Cortes de peças de revolução ----------
/** Trecho do comprimento com os anéis de material [raio interno, raio externo, é nervura?]. */
export interface Trecho { x0: number; x1: number; aneis: [number, number, boolean?][] }
export interface Revolucao { id: string; nome: string; trechos: Trecho[] }
export const revolucoes: Revolucao[] = [
  {
    id: "bucha",
    nome: "bucha com flange",
    trechos: [
      { x0: 0, x1: 20, aneis: [[15, 50]] },
      { x0: 20, x1: 55, aneis: [[15, 30]] },
      { x0: 55, x1: 70, aneis: [[20, 30]] },
    ],
  },
  {
    id: "polia",
    nome: "polia com nervuras",
    trechos: [
      { x0: 0, x1: 15, aneis: [[12, 22]] },
      { x0: 15, x1: 25, aneis: [[12, 22], [44, 52]] },
      { x0: 25, x1: 35, aneis: [[12, 22], [22, 44, true], [44, 52]] },
      { x0: 35, x1: 45, aneis: [[12, 22], [44, 52]] },
      { x0: 45, x1: 60, aneis: [[12, 22]] },
    ],
  },
];
export const NERVURA = { n: 4, larg: 8 }; // nervuras da polia: quantas e a espessura de cada uma

export type Corte = "externa" | "total" | "meio" | "parcial";
/** Área hachurada na vista longitudinal, em mm². Nervura cortada ao comprido não leva hachura. */
export function areaLongitudinal(r: Revolucao, c: Corte): number {
  const metade = r.trechos.reduce((s, t) => s + t.aneis.reduce((a, [i, e, nerv]) => a + (nerv ? 0 : (e - i) * (t.x1 - t.x0)), 0), 0);
  return c === "total" ? 2 * metade : c === "meio" ? metade : 0;
}
/** Seção transversal na posição x: só o material cortado, em mm². Aqui a nervura é cortada de través e leva hachura. */
export function areaSecao(r: Revolucao, x: number): number {
  const t = r.trechos.find((k) => x >= k.x0 && x < k.x1) ?? r.trechos[r.trechos.length - 1];
  return t.aneis.reduce((s, [i, e, nerv]) => s + (nerv ? NERVURA.n * NERVURA.larg * (e - i) : Math.PI * (e * e - i * i)), 0);
}
export const trechoEm = (r: Revolucao, x: number) => r.trechos.find((k) => x >= k.x0 && x < k.x1) ?? r.trechos[r.trechos.length - 1];
export const comprimento = (r: Revolucao) => r.trechos[r.trechos.length - 1].x1;
