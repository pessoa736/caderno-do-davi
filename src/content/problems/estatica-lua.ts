import type { Problem } from "../types.ts";

// Problemas de Estática feitos para o Lua Lab: sem starter nem solução em JS. A solução que o aluno
// vê são os blocos de lua-estatica.ts, e o `npm test` monta esses blocos e confere com o `reference`.

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const z = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v);
type V3 = number[];
const sub = (a: V3, b: V3) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norma = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const cruz = (a: V3, b: V3) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const esc = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const det3 = (a: V3, b: V3, c: V3) => esc(a, cruz(b, c)); // colunas a, b, c
type Carga = { P: number; a: number };
type PW = { W: number; x: number };

// ---------- vetores força ----------

function paralelogramo(F1: number, F2: number, anguloDeg: number) {
  const t = anguloDeg * RAD;
  const R = Math.sqrt(Math.max(0, F1 * F1 + F2 * F2 + 2 * F1 * F2 * Math.cos(t)));
  if (R < 1e-9) return { R: 0, alfaDeg: 0 };
  return { R, alfaDeg: Math.atan2(F2 * Math.sin(t), F1 + F2 * Math.cos(t)) * DEG };
}

function projecao(F: V3, d: V3) {
  const Ld = norma(d);
  const LF = norma(F);
  if (Ld < 1e-12 || LF < 1e-12) return null;
  const par = esc(F, d) / Ld;
  return { paralela: par, perpendicular: Math.sqrt(Math.max(0, LF * LF - par * par)), anguloDeg: Math.acos(Math.max(-1, Math.min(1, par / LF))) * DEG };
}

function resultanteCabos(topo: V3, cabos: { ancora: V3; T: number }[]) {
  const R = [0, 0, 0];
  for (const c of cabos) {
    const r = sub(c.ancora, topo);
    const L = norma(r);
    for (let i = 0; i < 3; i++) R[i] += (c.T * r[i]) / L;
  }
  return { R, modulo: norma(R) };
}

// ---------- equilíbrio da partícula ----------

function molaECabo(W: number, thetaDeg: number, k: number, L0: number) {
  const t = thetaDeg * RAD;
  const T = W / Math.sin(t);
  const Fm = T * Math.cos(t);
  return { T, Fmola: Fm, L: L0 + Fm / k };
}

function pesoMaximo(theta1Deg: number, theta2Deg: number, Tmax1: number, Tmax2: number) {
  const t1 = theta1Deg * RAD;
  const t2 = theta2Deg * RAD;
  const s = Math.sin(t1 + t2);
  const W1 = Math.cos(t2) > 1e-12 ? (Tmax1 * s) / Math.cos(t2) : Infinity;
  const W2 = Math.cos(t1) > 1e-12 ? (Tmax2 * s) / Math.cos(t1) : Infinity;
  return W1 <= W2 ? { W: W1, critico: 1 } : { W: W2, critico: 2 };
}

function equilibrio3D(W: number, P: V3, A: V3, B: V3, C: V3) {
  const u = (Q: V3) => {
    const r = sub(Q, P);
    const L = norma(r);
    return r.map((x) => x / L);
  };
  const a = u(A);
  const b = u(B);
  const c = u(C);
  const D = det3(a, b, c);
  if (Math.abs(D) < 1e-12) return null;
  const f = [0, 0, W];
  return [det3(f, b, c) / D, det3(a, f, c) / D, det3(a, b, f) / D];
}

function gauss(A0: number[][], b0: number[]) {
  const A = A0.map((r) => [...r]);
  const b = [...b0];
  const n = b.length;
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
    if (Math.abs(A[p][k]) < 1e-12) return null;
    [A[k], A[p]] = [A[p], A[k]];
    [b[k], b[p]] = [b[p], b[k]];
    for (let i = k + 1; i < n; i++) {
      const m = A[i][k] / A[k][k];
      for (let j = k; j < n; j++) A[i][j] -= m * A[k][j];
      b[i] -= m * b[k];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i];
    for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j];
    x[i] = s / A[i][i];
  }
  return x;
}

// ---------- momento ----------

function cargaTombamento(pesos: PW[], d: number, FS: number) {
  const M = pesos.reduce((s, p) => s + p.W * p.x, 0);
  const Pmax = -M / d;
  if (Pmax <= 0) return { Pmax: 0, Padm: 0 };
  return { Pmax, Padm: Pmax / FS };
}

function momentoEixo(A: V3, B: V3, P: V3, F: V3) {
  const e = sub(B, A);
  const L = norma(e);
  if (L < 1e-12) return null;
  const u = e.map((x) => x / L);
  const Ma = esc(u, cruz(sub(P, A), F));
  return { Ma, vetor: u.map((x) => Ma * x) };
}

function reduzir(forcas: { p: number[]; F: number[] }[], binarios: number[]) {
  let Rx = 0;
  let Ry = 0;
  let M = 0;
  for (const f of forcas) {
    Rx += f.F[0];
    Ry += f.F[1];
    M += f.p[0] * f.F[1] - f.p[1] * f.F[0];
  }
  for (const C of binarios) M += C;
  return { Rx, Ry, MO: M, x: Math.abs(Ry) > 1e-9 ? M / Ry : 0 };
}

// ---------- equilíbrio do corpo rígido ----------

function engaste(L: number, cargas: Carga[], w: number) {
  let V = w * L;
  let M = (w * L * L) / 2;
  for (const c of cargas) {
    V += c.P;
    M += c.P * c.a;
  }
  return { V, M };
}

function cargaTrapezio(w1: number, w2: number, L: number) {
  const Fr = w1 * L;
  const Ft = ((w2 - w1) * L) / 2;
  const F = Fr + Ft;
  if (Math.abs(F) < 1e-12) return { F: 0, x: 0 };
  return { F, x: (Fr * (L / 2) + Ft * ((2 * L) / 3)) / F };
}

function reacoesApoios(xA: number, xB: number, cargas: Carga[]) {
  let soma = 0;
  let MA = 0;
  for (const c of cargas) {
    soma += c.P;
    MA += c.P * (c.a - xA);
  }
  const RB = MA / (xB - xA);
  return { RA: soma - RB, RB };
}

function esforcos(L: number, cargas: Carga[], w: number, x: number) {
  let soma = w * L;
  let mom = (w * L * L) / 2;
  for (const c of cargas) {
    soma += c.P;
    mom += c.P * c.a;
  }
  const RA = soma - mom / L;
  let V = RA - w * x;
  let M = RA * x - (w * x * x) / 2;
  for (const c of cargas)
    if (c.a < x) {
      V -= c.P;
      M -= c.P * (x - c.a);
    }
  return { V, M };
}

function estaticidade(apoios: string[], rotulas: number) {
  const n: Record<string, number> = { rolete: 1, cabo: 1, pino: 2, engaste: 3 };
  let r = 0;
  for (const a of apoios) {
    if (n[a] === undefined) return null;
    r += n[a];
  }
  const g = r - 3 - rotulas;
  return { r, g, tipo: g < 0 ? "hipostática" : g > 0 ? "hiperestática" : "isostática" };
}

// ---------- centroide ----------

function cgAeronave(itens: PW[], xmin: number, xmax: number) {
  let W = 0;
  let M = 0;
  for (const it of itens) {
    W += it.W;
    M += it.W * it.x;
  }
  if (W <= 0) return null;
  const x = M / W;
  return { W, x, ok: x >= xmin && x <= xmax };
}

function centroidePoligono(pts: number[][]) {
  const n = pts.length;
  if (n < 3) return null;
  let A = 0;
  let Cx = 0;
  let Cy = 0;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % n];
    const c = p[0] * q[1] - q[0] * p[1];
    A += c;
    Cx += (p[0] + q[0]) * c;
    Cy += (p[1] + q[1]) * c;
  }
  A /= 2;
  if (Math.abs(A) < 1e-12) return null;
  return { A: Math.abs(A), x: Cx / (6 * A), y: Cy / (6 * A) };
}

type Fig = { tipo: string; b?: number; h?: number; r?: number; x0: number; y0: number; furo?: boolean };
function centroideFiguras(figs: Fig[]) {
  let A = 0;
  let Qx = 0;
  let Qy = 0;
  for (const f of figs) {
    let a: number;
    let cx: number;
    let cy: number;
    if (f.tipo === "retangulo") [a, cx, cy] = [f.b! * f.h!, f.x0 + f.b! / 2, f.y0 + f.h! / 2];
    else if (f.tipo === "triangulo") [a, cx, cy] = [(f.b! * f.h!) / 2, f.x0 + f.b! / 3, f.y0 + f.h! / 3];
    else if (f.tipo === "semicirculo") [a, cx, cy] = [(Math.PI * f.r! ** 2) / 2, f.x0, f.y0 + (4 * f.r!) / (3 * Math.PI)];
    else if (f.tipo === "circulo") [a, cx, cy] = [Math.PI * f.r! ** 2, f.x0, f.y0];
    else return null;
    if (f.furo) a = -a;
    A += a;
    Qy += a * cx;
    Qx += a * cy;
  }
  if (A <= 1e-12) return null;
  return { A, x: Qy / A, y: Qx / A };
}

function forcaComporta(d1: number, d2: number, b: number) {
  const gama = 1000 * 9.81;
  return { F: (gama * b * (d2 ** 2 - d1 ** 2)) / 2, yp: (2 * (d2 ** 3 - d1 ** 3)) / (3 * (d2 ** 2 - d1 ** 2)) };
}

// ---------- centroide por integração ----------

function centroideCurva(b: number, h: number, n: number) {
  return { A: (b * h) / (n + 1), x: ((n + 1) * b) / (n + 2), y: ((n + 1) * h) / (2 * (2 * n + 1)) };
}

function complemento(b: number, h: number, n: number) {
  const c = centroideCurva(b, h, n);
  const A = b * h - c.A;
  if (A < 1e-12) return null;
  return { A, x: ((b * h * b) / 2 - c.A * c.x) / A, y: ((b * h * h) / 2 - c.A * c.y) / A };
}

function centroideSimpson(ys: number[], dx: number) {
  const N = ys.length - 1;
  if (N < 2 || N % 2 === 1) return null;
  let A = 0;
  let Qy = 0;
  let Qx = 0;
  ys.forEach((y, i) => {
    const p = i === 0 || i === N ? 1 : i % 2 === 1 ? 4 : 2;
    A += p * y;
    Qy += p * i * dx * y;
    Qx += (p * y * y) / 2;
  });
  [A, Qy, Qx] = [(A * dx) / 3, (Qy * dx) / 3, (Qx * dx) / 3];
  if (A <= 1e-12) return null;
  return { A, x: Qy / A, y: Qx / A };
}

// ---------- momento de inércia ----------

function perfilI(bf: number, tf: number, hw: number, tw: number) {
  const A = 2 * bf * tf + hw * tw;
  const d = hw + 2 * tf;
  const Ix = (bf * d ** 3) / 12 - ((bf - tw) * hw ** 3) / 12;
  const Iy = (2 * tf * bf ** 3) / 12 + (hw * tw ** 3) / 12;
  return { A, Ix, Iy, rx: Math.sqrt(Ix / A), ry: Math.sqrt(Iy / A) };
}

function eixoTubular(D: number, d: number) {
  if (d >= D || d < 0) return null;
  const A = (Math.PI * (D ** 2 - d ** 2)) / 4;
  const J = (Math.PI * (D ** 4 - d ** 4)) / 32;
  return { A, I: J / 2, J, r: Math.sqrt(J / 2 / A) };
}

function cargaEuler(E: number, b: number, h: number, L: number, K: number) {
  const Imin = Math.min((b * h ** 3) / 12, (h * b ** 3) / 12);
  return { Imin, Pcr: (Math.PI ** 2 * E * Imin) / (K * L) ** 2 };
}

function inerciaCurva(b: number, h: number, n: number) {
  const { A, y } = centroideCurva(b, h, n);
  const Ix = (h ** 3 * b) / (3 * (3 * n + 1));
  return { Ix, Iy: (h * b ** 3) / (n + 3), Ixc: Ix - A * y * y };
}

// ---------- produto de inércia ----------

function girarEixos(Ix: number, Iy: number, Ixy: number, thetaDeg: number) {
  const t = 2 * thetaDeg * RAD;
  const m = (Ix + Iy) / 2;
  const d = (Ix - Iy) / 2;
  return { Iu: m + d * Math.cos(t) - Ixy * Math.sin(t), Iv: m - d * Math.cos(t) + Ixy * Math.sin(t), Iuv: z(d * Math.sin(t) + Ixy * Math.cos(t)) };
}

function produtoComposto(rets: { b: number; h: number; x0: number; y0: number }[]) {
  let A = 0;
  let Qx = 0;
  let Qy = 0;
  for (const r of rets) {
    const a = r.b * r.h;
    A += a;
    Qy += a * (r.x0 + r.b / 2);
    Qx += a * (r.y0 + r.h / 2);
  }
  if (A <= 0) return null;
  const xc = Qy / A;
  const yc = Qx / A;
  let Ix = 0;
  let Iy = 0;
  let Ixy = 0;
  for (const r of rets) {
    const a = r.b * r.h;
    const dx = r.x0 + r.b / 2 - xc;
    const dy = r.y0 + r.h / 2 - yc;
    Ix += (r.b * r.h ** 3) / 12 + a * dy * dy;
    Iy += (r.h * r.b ** 3) / 12 + a * dx * dx;
    Ixy += a * dx * dy;
  }
  return { x: xc, y: yc, Ix, Iy, Ixy };
}

// ---------- problemas ----------

const base = { subject: "estatica" as const };

export const estaticaLuaProblems: Problem[] = [
  // vetores força
  {
    ...base,
    id: "estatica-paralelogramo",
    topic: "vetores-forca",
    title: "Lei do paralelogramo: duas forças",
    difficulty: 1,
    statement: `Duas forças **F1** e **F2** (N) puxam o mesmo ponto, e **anguloDeg** é o ângulo entre elas (0 a 180°). Pela lei do paralelogramo, a resultante é a diagonal:

$$ R = \\sqrt{F_1^2 + F_2^2 + 2F_1F_2\\cos\\theta}

Escreva **paralelogramo(F1, F2, anguloDeg)** que devolve a tabela **{ R = ..., alfaDeg = ... }**: o módulo da resultante e o ângulo α entre a resultante e F1, em graus (0 a 180).

Se R < 1e-9, devolva **{ R = 0, alfaDeg = 0 }**.`,
    functionName: "paralelogramo",
    examples: [
      { args: [600, 800, 90], note: "perpendiculares: 1000 N a 53,13° de F1" },
      { args: [500, 300, 60], note: "≈ 700 N a 21,79°" },
    ],
    hidden: [
      { args: [200, 150, 0], note: "mesma direção: soma" },
      { args: [400, 400, 180], note: "opostas e iguais: zero" },
      { args: [100, 250, 180], note: "opostas, F2 maior: α = 180°" },
      { args: [100, 200, 150], note: "ângulo obtuso: α passa de 90°" },
      { args: [350, 0, 45], note: "F2 nula" },
    ],
    tolerance: 1e-4,
    hints: [
      "O sinal dentro da raiz é **+**: o ângulo da fórmula é o ângulo entre as forças, não o do triângulo de forças (que é 180° − θ).",
      "Para α, decomponha no eixo de F1: componente paralela F1 + F2·cos θ e perpendicular F2·sen θ.",
      "Use `math.atan(y, x)`, com dois argumentos: ele acerta o quadrante quando α passa de 90°.",
    ],
    reference: paralelogramo,
  },
  {
    ...base,
    id: "estatica-projecao",
    topic: "vetores-forca",
    title: "Componentes de uma força ao longo de uma linha",
    difficulty: 2,
    statement: `Uma força **F = {Fx, Fy, Fz}** (N) puxa uma barra cuja direção é **d = {dx, dy, dz}** (qualquer comprimento, não precisa ser unitário). Pelo produto escalar:

$$ F_{\\parallel} = \\mathbf F \\cdot \\dfrac{\\mathbf d}{|\\mathbf d|} \\qquad F_{\\perp} = \\sqrt{|\\mathbf F|^2 - F_{\\parallel}^2}

Escreva **projecao(F, d)** que devolve **{ paralela = ..., perpendicular = ..., anguloDeg = ... }**:

- **paralela**: componente de F ao longo de d, com sinal (negativa se F aponta contra d);
- **perpendicular**: a componente perpendicular, ≥ 0 (use max(0, …) dentro da raiz);
- **anguloDeg**: o ângulo entre F e d, de 0 a 180°.

Se |d| ou |F| for menor que 1e-12, devolva **nil**.`,
    functionName: "projecao",
    examples: [
      { args: [[300, -200, 600], [2, 3, 6]], note: "|d| = 7: paralela ≈ 514,3 N" },
      { args: [[100, 0, 0], [1, 1, 0]], note: "45° entre F e d" },
    ],
    hidden: [
      { args: [[0, 50, 0], [10, 0, 0]], note: "perpendicular: paralela = 0" },
      { args: [[-40, 0, 30], [4, 0, -3]], note: "F contra d: ângulo de 180°" },
      { args: [[10, 20, 30], [0, 0, 0]], note: "direção nula" },
      { args: [[120, -80, 45], [-1, 2, 2]], note: "caso geral" },
      { args: [[0, 0, 0], [1, 2, 3]], note: "força nula" },
    ],
    tolerance: 1e-5,
    hints: [
      "Divida o produto escalar por |d|: se esquecer, a componente sai multiplicada pelo comprimento de d.",
      "A perpendicular vem de Pitágoras com o módulo de F, não da subtração dos módulos.",
      "cos θ = F∥/|F|. Limite o argumento do `math.acos` a [−1, 1] para não dar NaN.",
    ],
    reference: projecao,
  },
  {
    ...base,
    id: "estatica-resultante-estais",
    topic: "vetores-forca",
    title: "Resultante dos estais no topo de um mastro",
    difficulty: 2,
    statement: `O topo de um mastro está em **topo = {x, y, z}** (m) e vários estais (cabos) descem dele até âncoras no chão. Cada estai é uma tabela **{ ancora = {x, y, z}, T = tração em N }**. A força de cada cabo no topo aponta **do topo para a âncora**.

Escreva **resultanteCabos(topo, cabos)** que devolve **{ R = {Rx, Ry, Rz}, modulo = ... }**, a soma vetorial das forças dos cabos (N).

Com a lista vazia, R = {0, 0, 0} e modulo = 0. Nenhuma âncora coincide com o topo.`,
    functionName: "resultanteCabos",
    examples: [
      {
        args: [[0, 0, 12], [{ ancora: [9, 0, 0], T: 750 }, { ancora: [-4, 3, 0], T: 650 }]],
        note: "dois estais: comprimentos 15 m e 13 m",
      },
      { args: [[0, 0, 10], [{ ancora: [0, 0, 0], T: 100 }]], note: "um cabo vertical: R = {0, 0, −100}" },
    ],
    hidden: [
      { args: [[0, 0, 20], []], note: "sem cabos" },
      {
        args: [[0, 0, 8], [{ ancora: [6, 0, 0], T: 500 }, { ancora: [-3, 5.196152422706632, 0], T: 500 }, { ancora: [-3, -5.196152422706632, 0], T: 500 }]],
        note: "três estais simétricos: só sobra a componente vertical",
      },
      { args: [[1, 2, 15], [{ ancora: [7, -1, 0], T: 1200 }, { ancora: [-5, 8, 1], T: 900 }]], note: "mastro fora da origem" },
      { args: [[0, 0, 5], [{ ancora: [3, 0, 1], T: 400 }, { ancora: [0, 4, 2], T: 300 }, { ancora: [-2, -2, 0], T: 250 }, { ancora: [5, 5, 0], T: 600 }]], note: "quatro estais" },
    ],
    tolerance: 1e-5,
    hints: [
      "Para cada cabo: r = âncora − topo e |r| pela raiz da soma dos quadrados.",
      "A força do cabo é T·r/|r|. Some essa parcela em R, componente a componente.",
      "Os três estais a 120° um do outro, com a mesma tração, anulam as componentes horizontais.",
    ],
    reference: resultanteCabos,
  },
  // equilíbrio da partícula
  {
    ...base,
    id: "estatica-mola-e-cabo",
    topic: "equilibrio-particula",
    title: "Peso sustentado por um cabo e uma mola",
    difficulty: 1,
    statement: `Um peso **W** (N) está preso num nó. Do nó sai um **cabo** que sobe para a esquerda, a **thetaDeg** acima da horizontal (0 < θ ≤ 90°), e uma **mola horizontal** para a direita, de rigidez **k** (N/m) e comprimento natural **L0** (m).

Pelo DCL do nó, ΣFx = 0 e ΣFy = 0. A mola obedece a F = k·(L − L0).

Escreva **molaECabo(W, thetaDeg, k, L0)** que devolve **{ T = ..., Fmola = ..., L = ... }**: tração no cabo (N), força na mola (N) e comprimento da mola esticada (m).`,
    functionName: "molaECabo",
    examples: [
      { args: [200, 30, 2000, 0.5], note: "T = 400 N, mola com ≈ 346 N" },
      { args: [500, 45, 10000, 0.3], note: "a 45°, mola e peso iguais" },
    ],
    hidden: [
      { args: [100, 90, 500, 0.4], note: "cabo vertical: mola sem força" },
      { args: [80, 10, 4000, 0.25], note: "cabo quase horizontal: forças grandes" },
      { args: [1500, 60, 25000, 1.2], note: "caso geral" },
      { args: [0, 40, 100, 0.5], note: "sem peso: mola no comprimento natural" },
    ],
    tolerance: 1e-6,
    hints: [
      "ΣFy: só o cabo segura o peso na vertical, então T·sen θ = W.",
      "ΣFx: a componente horizontal do cabo é igual à força da mola, Fmola = T·cos θ.",
      "O comprimento é L0 + Fmola/k: a força dá só o quanto a mola esticou.",
    ],
    reference: molaECabo,
  },
  {
    ...base,
    id: "estatica-peso-maximo",
    topic: "equilibrio-particula",
    title: "O maior peso que dois cabos aguentam",
    difficulty: 2,
    statement: `Mesmo arranjo do problema das trações em dois cabos: o cabo 1 sobe para a esquerda a **theta1Deg** da horizontal e o cabo 2 sobe para a direita a **theta2Deg**. Cada cabo tem uma tração máxima, **Tmax1** e **Tmax2** (N).

Com um peso W, as trações são

$$ T_1 = \\dfrac{W\\cos\\theta_2}{\\operatorname{sen}(\\theta_1+\\theta_2)} \\qquad T_2 = \\dfrac{W\\cos\\theta_1}{\\operatorname{sen}(\\theta_1+\\theta_2)}

Escreva **pesoMaximo(theta1Deg, theta2Deg, Tmax1, Tmax2)** que devolve **{ W = ..., critico = 1 ou 2 }**: o maior peso possível e qual cabo chega primeiro ao limite. Em empate, critico = 1.

Garantias: 0 ≤ θ₁, θ₂ ≤ 90 e 0 < θ₁ + θ₂ < 180. Se um cabo estiver na vertical (θ = 90°), o **outro** não carrega nada e não limita o peso (use cos > 1e-12 para decidir).`,
    functionName: "pesoMaximo",
    examples: [
      { args: [30, 45, 1000, 1500], note: "o cabo 1 limita" },
      { args: [60, 20, 2000, 800], note: "o cabo 2 limita" },
    ],
    hidden: [
      { args: [45, 45, 700, 700], note: "simétrico: empate, critico = 1" },
      { args: [90, 30, 500, 5000], note: "cabo 1 vertical: o cabo 2 não carrega nada" },
      { args: [20, 90, 900, 1200], note: "cabo 2 vertical: só ele limita" },
      { args: [10, 15, 3000, 3000], note: "cabos quase horizontais: peso pequeno" },
      { args: [50, 70, 1200, 400], note: "caso geral" },
    ],
    tolerance: 1e-6,
    hints: [
      "Para cada cabo, ache o peso que leva a tração dele ao limite: W1 = Tmax1·sen(θ1+θ2)/cos θ2.",
      "O peso máximo é o **menor** dos dois: com mais que isso, um cabo rompe.",
      "Comece W1 e W2 com `math.huge` e só calcule quando o cosseno não for zero.",
    ],
    reference: pesoMaximo,
  },
  {
    ...base,
    id: "estatica-equilibrio-3d",
    topic: "equilibrio-particula",
    title: "Três cabos sustentando um peso em 3D",
    difficulty: 3,
    statement: `Um anel em **P = {x, y, z}** (m) sustenta um peso **W** (N, para baixo, −z) e está preso a três cabos que vão até as âncoras **A**, **B** e **C**. Cada cabo puxa o anel de P para a sua âncora, com tração desconhecida.

Equilíbrio: $T_A\\mathbf u_A + T_B\\mathbf u_B + T_C\\mathbf u_C + (0, 0, -W) = \\mathbf 0$, um sistema 3×3. Resolva pela regra de Cramer, com o determinante escrito como produto misto: det[a b c] = a · (b × c).

Escreva **equilibrio3D(W, P, A, B, C)** que devolve a lista **{TA, TB, TC}** (N). Se |det| < 1e-12 (cabos no mesmo plano que P, por exemplo), devolva **nil**.`,
    functionName: "equilibrio3D",
    examples: [
      { args: [900, [0, 0, 0], [-2, -2, 4], [4, 0, 4], [-2, 2, 4]], note: "âncoras acima do anel" },
      { args: [600, [0, 0, 0], [0, -3, 4], [3, 3, 4], [-3, 3, 4]], note: "caso do livro, adaptado" },
    ],
    hidden: [
      { args: [500, [0, 0, 0], [1, 0, 0], [0, 1, 0], [-1, -1, 0]], note: "âncoras no plano do anel: sem solução" },
      { args: [1000, [1, 1, 2], [0, 0, 6], [4, 1, 7], [1, 5, 5]], note: "anel fora da origem" },
      { args: [250, [0, 0, 0], [0, 0, 5], [3, 0, 4], [0, 3, 4]], note: "um cabo vertical" },
      { args: [800, [0, 0, 0], [-3, 1, 2], [2, -3, 3], [2, 2, 1]], note: "caso geral" },
    ],
    tolerance: 1e-5,
    hints: [
      "Uma função interna `unit(Q)` que devolve o vetor unitário de P para Q evita repetir a conta três vezes.",
      "Cramer: TA = det[f b c]/D, TB = det[a f c]/D, TC = det[a b f]/D, com f = {0, 0, W}, o lado direito.",
      "O lado direito é +W: o peso foi para o outro lado da igualdade. Com −W, as trações saem negativas.",
    ],
    reference: equilibrio3D,
  },
  {
    ...base,
    id: "estatica-gauss",
    topic: "equilibrio-particula",
    title: "Sistema linear n×n por eliminação de Gauss",
    difficulty: 3,
    statement: `Problemas com muitos cabos ou muitos nós dão sistemas lineares maiores que 3×3, e Cramer fica caro. A eliminação de Gauss com **pivoteamento parcial** resolve qualquer tamanho:

1. para cada coluna k, escolha a linha p (de k a n) com o maior |A[p][k]| e troque as linhas k e p **em A e em b**;
2. zere a coluna k abaixo da diagonal: linha i ← linha i − m·linha k, com m = A[i][k]/A[k][k];
3. resolva o sistema triangular de baixo para cima (retro-substituição).

Escreva **gauss(A, b)** que devolve a lista **x** com A·x = b. Se algum pivô tiver |A[p][k]| < 1e-12, o sistema é singular: devolva **nil**. Pode alterar A e b.`,
    functionName: "gauss",
    examples: [
      { args: [[[2, 1], [1, 3]], [5, 10]], note: "x = {1, 3}" },
      { args: [[[0, 2, 1], [1, 1, 1], [2, 1, 3]], [5, 6, 13]], note: "A[1][1] = 0: precisa trocar linhas" },
    ],
    hidden: [
      { args: [[[1, 2], [2, 4]], [3, 6]], note: "singular" },
      { args: [[[4]], [10]], note: "1×1" },
      { args: [[[0, 0, 1], [0, 1, 0], [1, 0, 0]], [3, 2, 1]], note: "permutação" },
      {
        args: [[[0.866, -0.5, 0, 0], [0.5, 0.866, 0, 0], [-0.866, 0, 1, 0], [-0.5, 0, 0, 1]], [0, 1000, 0, 0]],
        note: "4×4 de uma treliça",
      },
      { args: [[[1e-14, 1], [1, 1]], [1, 2]], note: "pivô minúsculo: o pivoteamento salva" },
      { args: [[[3, -1, 2], [6, -2, 4], [1, 5, 0]], [1, 2, 3]], note: "linhas proporcionais: singular" },
    ],
    tolerance: 1e-6,
    hints: [
      "Em Lua, trocar duas linhas é uma linha só: `A[k], A[p] = A[p], A[k]`. Não esqueça de trocar b junto.",
      "Na eliminação, o laço de j vai de k a n; no b, uma conta só por linha.",
      "Na retro-substituição, i vai de n até 1 com passo −1: `for i = n, 1, -1 do`.",
    ],
    reference: gauss,
  },
  // momento
  {
    ...base,
    id: "estatica-tombamento",
    topic: "momento",
    title: "Carga máxima antes de um guindaste tombar",
    difficulty: 1,
    statement: `Um guindaste móvel tomba girando em torno da **roda dianteira**, o ponto x = 0. As partes do guindaste são **pesos = { {W = ..., x = ...}, ... }** (N, m): x < 0 fica atrás da roda e segura o guindaste; x > 0 fica à frente e ajuda a tombar. A carga P é içada a uma distância **d** > 0 à frente da roda.

No tombamento iminente, a roda de trás perde o contato e o momento em torno da roda dianteira é zero:

$$ P\\,d + \\sum W_i\\,x_i = 0

Escreva **cargaTombamento(pesos, d, FS)** que devolve **{ Pmax = ..., Padm = ... }**: a carga que faz o guindaste tombar e a carga admissível com o fator de segurança FS (Padm = Pmax/FS). Se o guindaste já tomba sem carga (Pmax ≤ 0), devolva **{ Pmax = 0, Padm = 0 }**.`,
    functionName: "cargaTombamento",
    examples: [
      { args: [[{ W: 60000, x: -1.5 }, { W: 20000, x: -4 }], 6, 1.5], note: "corpo e contrapeso atrás da roda" },
      { args: [[{ W: 50000, x: -2 }, { W: 8000, x: 3 }], 10, 2], note: "a lança pesa à frente" },
    ],
    hidden: [
      { args: [[{ W: 10000, x: 1 }], 5, 1.5], note: "só peso à frente: já tomba" },
      { args: [[], 4, 1], note: "sem pesos" },
      { args: [[{ W: 120000, x: -2.2 }, { W: 35000, x: -5 }, { W: 15000, x: 4 }], 12, 1.25], note: "caso geral" },
      { args: [[{ W: 40000, x: -3 }, { W: 40000, x: 3 }], 2, 1.5], note: "pesos que se equilibram" },
    ],
    tolerance: 1e-6,
    hints: [
      "Some W·x de todas as partes, com o sinal de x: atrás da roda o produto é negativo.",
      "Da equação, P = −(Σ W·x)/d. O sinal de menos é o que transforma o momento estabilizante em carga positiva.",
      "A admissível é **menor** que a de tombamento: divida pelo fator de segurança.",
    ],
    reference: cargaTombamento,
  },
  {
    ...base,
    id: "estatica-momento-eixo",
    topic: "momento",
    title: "Momento de uma força em relação a um eixo",
    difficulty: 2,
    statement: `Uma força **F = {Fx, Fy, Fz}** (N) atua no ponto **P** (m). Um eixo passa pelos pontos **A** e **B**, como a dobradiça de uma porta ou o eixo de uma manivela. O momento em relação ao eixo é a projeção do momento em A sobre a direção do eixo:

$$ M_a = \\mathbf u_{AB} \\cdot (\\mathbf r_{AP} \\times \\mathbf F)

Escreva **momentoEixo(A, B, P, F)** que devolve **{ Ma = ..., vetor = {..., ..., ...} }**: o momento escalar (N·m, com sinal pela regra da mão direita em torno de u, de A para B) e o vetor Ma·u. Se A e B coincidirem, devolva **nil**.`,
    functionName: "momentoEixo",
    examples: [
      { args: [[0, 0, 0], [0, 0, 1], [0.8, 0, 0], [0, 50, 0]], note: "porta no eixo z: Ma = 40 N·m" },
      { args: [[0, 0, 0], [3, 4, 0], [2, 1, 3], [100, -200, 50]], note: "eixo inclinado no plano xy" },
    ],
    hidden: [
      { args: [[1, 1, 1], [1, 1, 1], [2, 0, 0], [0, 0, 10]], note: "eixo sem direção" },
      { args: [[0, 0, 0], [0, 0, 2], [0, 0, 5], [10, 20, 0]], note: "força aplicada no próprio eixo" },
      { args: [[0, 0, 0], [1, 0, 0], [0, 2, 0], [30, 0, 0]], note: "força paralela ao eixo: zero" },
      { args: [[1, -2, 0], [4, 2, 0], [2, 3, 2], [-60, 40, 80]], note: "eixo fora da origem" },
      { args: [[0, 0, 0], [0, 0, -1], [0.8, 0, 0], [0, 50, 0]], note: "eixo invertido: o sinal troca" },
    ],
    tolerance: 1e-6,
    hints: [
      "u = (B − A)/|B − A|; r vai de um ponto do eixo até o ponto da força, por exemplo r = P − A.",
      "Calcule M = r × F e depois o produto escalar u·M. Somar as componentes de M não é projeção.",
      "Qualquer ponto do eixo serve para r: com B no lugar de A o resultado é o mesmo.",
    ],
    reference: momentoEixo,
  },
  {
    ...base,
    id: "estatica-reduzir-sistema",
    topic: "momento",
    title: "Sistema força-binário e resultante única",
    difficulty: 3,
    statement: `Um sistema de forças no plano, mais alguns binários, atua numa placa. Cada força é **{ p = {x, y}, F = {Fx, Fy} }** (m, N) e cada binário é um número **C** (N·m, anti-horário positivo).

1. Reduza tudo ao ponto O = (0, 0): resultante **R = ΣF** e momento **MO = Σ(x·Fy − y·Fx) + ΣC**.
2. A resultante única (a mesma R, sem binário) passa por um ponto do eixo x tal que o momento dela em O seja MO: como x·Ry = MO, **x = MO/Ry**.

Escreva **reduzir(forcas, binarios)** que devolve **{ Rx = ..., Ry = ..., MO = ..., x = ... }**. Se |Ry| ≤ 1e-9, a linha de ação não corta o eixo x num ponto só: devolva x = 0.`,
    functionName: "reduzir",
    examples: [
      {
        args: [[{ p: [2, 0], F: [0, -500] }, { p: [5, 0], F: [0, -300] }], [0]],
        note: "duas cargas numa viga: a resultante passa em x = 3,125 m",
      },
      {
        args: [[{ p: [0, 2], F: [400, 0] }, { p: [3, 1], F: [-100, 250] }], [-600]],
        note: "com um binário horário",
      },
    ],
    hidden: [
      { args: [[], [150, -50]], note: "só binários: R = 0" },
      { args: [[{ p: [1, 1], F: [100, 0] }, { p: [1, 3], F: [-100, 0] }], []], note: "binário formado por duas forças" },
      { args: [[{ p: [4, -2], F: [30, 60] }], []], note: "uma força só: x é onde ela cruza o eixo" },
      {
        args: [[{ p: [0, 0], F: [0, -1200] }, { p: [2.5, 1], F: [300, -800] }, { p: [6, -1], F: [-150, -400] }], [900, -350]],
        note: "caso geral",
      },
    ],
    tolerance: 1e-6,
    hints: [
      "No mesmo laço, some Fx em Rx, Fy em Ry e x·Fy − y·Fx em M.",
      "Binário é momento livre: entra direto na soma de M, sem braço.",
      "x = M/Ry só se Ry não for (quase) zero; senão, deixe x = 0.",
    ],
    reference: reduzir,
  },
  // equilíbrio do corpo rígido
  {
    ...base,
    id: "estatica-engaste",
    topic: "equilibrio-corpo-rigido",
    title: "Reações de uma viga em balanço (engaste)",
    difficulty: 1,
    statement: `Uma marquise é uma viga **engastada** na parede em x = 0 e livre em x = **L** (m). Ela recebe cargas pontuais **{ P = ..., a = ... }** (N, para baixo positivo, a medido da parede) e uma carga uniforme **w** (N/m) em todo o comprimento.

O engaste dá uma força vertical **V** (para cima) e um momento **M** (o que segura a viga de girar), pelas equações:

$$ V = \\sum P + wL \\qquad M = \\sum P\\,a + \\dfrac{wL^2}{2}

Escreva **engaste(L, cargas, w)** que devolve **{ V = ..., M = ... }** em N e N·m.`,
    functionName: "engaste",
    examples: [
      { args: [3, [{ P: 2000, a: 3 }], 0], note: "carga na ponta: M = P·L" },
      { args: [2.5, [], 1500], note: "só a distribuída: wL²/2" },
    ],
    hidden: [
      { args: [4, [], 0], note: "sem carga" },
      { args: [2, [{ P: 500, a: 0.5 }, { P: 800, a: 2 }], 1200], note: "pontuais e distribuída" },
      { args: [5, [{ P: 3000, a: 0 }], 0], note: "carga sobre o engaste: não dá momento" },
      { args: [1.8, [{ P: 1000, a: 1.2 }, { P: -400, a: 1.8 }], 900], note: "uma força para cima na ponta" },
    ],
    tolerance: 1e-9,
    hints: [
      "A distribuída vira uma força wL no meio do vão: braço L/2.",
      "O braço de cada carga pontual é a distância até a parede, a própria coordenada a.",
      "Comece V e M com a parte da distribuída e some as pontuais no laço.",
    ],
    reference: engaste,
  },
  {
    ...base,
    id: "estatica-carga-trapezoidal",
    topic: "equilibrio-corpo-rigido",
    title: "Resultante de uma carga distribuída trapezoidal",
    difficulty: 1,
    statement: `Uma carga distribuída varia linearmente de **w1** (N/m, em x = 0) até **w2** (em x = **L**), como o empuxo de terra num muro ou a neve acumulada num telhado. Ela vale o mesmo que uma força única **F**, igual à área do diagrama e aplicada no **centroide** dele.

Divida o trapézio num retângulo (altura w1) e num triângulo (altura w2 − w1, que pode ser negativa) e combine as duas partes.

Escreva **cargaTrapezio(w1, w2, L)** que devolve **{ F = ..., x = ... }**: a força (N) e a posição dela a partir de x = 0 (m). Se F for zero (|F| < 1e-12), devolva **{ F = 0, x = 0 }**.`,
    functionName: "cargaTrapezio",
    examples: [
      { args: [0, 3000, 6], note: "triangular: 9000 N a 4 m" },
      { args: [2000, 5000, 4], note: "trapézio" },
    ],
    hidden: [
      { args: [1500, 1500, 5], note: "uniforme: no meio" },
      { args: [4000, 0, 3], note: "triângulo invertido: a 1/3 de L" },
      { args: [6000, 1000, 2], note: "trapézio decrescente" },
      { args: [0, 0, 7], note: "sem carga" },
    ],
    tolerance: 1e-9,
    hints: [
      "Retângulo: força w1·L no meio, L/2. Triângulo: força (w2 − w1)·L/2.",
      "O centroide do triângulo fica a 2L/3 do lado em que a carga é zero (aqui, x = 0), não a L/3.",
      "x = (Fr·L/2 + Ft·2L/3)/(Fr + Ft): momento das partes dividido pela força total.",
    ],
    reference: cargaTrapezio,
  },
  {
    ...base,
    id: "estatica-viga-balanco",
    topic: "equilibrio-corpo-rigido",
    title: "Viga com balanço: apoios fora das pontas",
    difficulty: 2,
    statement: `Numa viga com balanço, os apoios não ficam nas pontas: há um **pino em xA** e um **rolete em xB** (m, xA ≠ xB), e as cargas pontuais **{ P = ..., a = ... }** (N, para baixo positivo) podem ficar entre os apoios ou no balanço.

Com ΣM_A = 0 e ΣFy = 0:

$$ R_B = \\dfrac{\\sum P\\,(a - x_A)}{x_B - x_A} \\qquad R_A = \\sum P - R_B

Escreva **reacoesApoios(xA, xB, cargas)** que devolve **{ RA = ..., RB = ... }** (N, para cima positivo). Reação negativa significa que o apoio precisa **segurar a viga para baixo**: num rolete comum ela levantaria.`,
    functionName: "reacoesApoios",
    examples: [
      { args: [0, 4, [{ P: 6000, a: 2 }, { P: 2000, a: 6 }]], note: "balanço de 2 m à direita" },
      { args: [1, 5, [{ P: 3000, a: 0 }, { P: 5000, a: 3 }]], note: "balanço à esquerda" },
    ],
    hidden: [
      { args: [0, 3, [{ P: 4000, a: 5 }]], note: "carga só no balanço: RA negativa" },
      { args: [2, 6, []], note: "sem carga" },
      { args: [1.5, 7.5, [{ P: 1000, a: 1.5 }, { P: 2500, a: 4 }, { P: 1800, a: 9 }]], note: "carga sobre o apoio A" },
      { args: [5, 1, [{ P: 3000, a: 3 }]], note: "rolete à esquerda do pino" },
    ],
    tolerance: 1e-9,
    hints: [
      "Tire momentos em A: o braço de cada carga é a − xA, não a própria coordenada a.",
      "O braço de RB também é medido a partir de A: xB − xA.",
      "RA sai de ΣFy: a soma das cargas menos RB.",
    ],
    reference: reacoesApoios,
  },
  {
    ...base,
    id: "estatica-esforcos-secao",
    topic: "equilibrio-corpo-rigido",
    title: "Cortante e momento numa seção da viga",
    difficulty: 2,
    statement: `Viga biapoiada de vão **L** (pino em x = 0, rolete em x = L), com cargas pontuais **{ P = ..., a = ... }** (N, para baixo) e carga uniforme **w** (N/m). Corte a viga na seção **x** e olhe só o pedaço da esquerda: o equilíbrio dele dá o esforço cortante V e o momento fletor M na seção.

$$ V(x) = R_A - w\\,x - \\sum_{a<x} P \\qquad M(x) = R_A\\,x - \\dfrac{w\\,x^2}{2} - \\sum_{a<x} P\\,(x-a)

Escreva **esforcos(L, cargas, w, x)** que devolve **{ V = ..., M = ... }** (N e N·m). RA sai de ΣM em B. Os testes não cortam a viga exatamente em cima de uma carga pontual.`,
    functionName: "esforcos",
    examples: [
      { args: [6, [{ P: 10000, a: 2 }], 0, 3], note: "à direita da carga: V negativo" },
      { args: [8, [], 2000, 4], note: "no meio, com distribuída: V = 0 e M = wL²/8" },
    ],
    hidden: [
      { args: [6, [{ P: 10000, a: 2 }], 0, 1], note: "à esquerda da carga" },
      { args: [10, [{ P: 4000, a: 3 }, { P: 6000, a: 7 }], 1500, 5], note: "entre as cargas" },
      { args: [5, [], 0, 2.5], note: "viga descarregada" },
      { args: [7, [{ P: 9000, a: 1 }, { P: 3000, a: 4 }], 800, 6.5], note: "perto do apoio B" },
      { args: [4, [{ P: 2000, a: 1 }], 500, 0], note: "na seção x = 0: só RA" },
    ],
    tolerance: 1e-9,
    hints: [
      "Calcule RA primeiro, como no problema das reações da viga biapoiada.",
      "Comece com V = RA − w·x e M = RA·x − w·x²/2, a parte que não depende das cargas pontuais.",
      "Só descontam as cargas que ficam à **esquerda** do corte (a < x).",
    ],
    reference: esforcos,
  },
  {
    ...base,
    id: "estatica-estaticidade",
    topic: "equilibrio-corpo-rigido",
    title: "Hipostática, isostática ou hiperestática?",
    difficulty: 1,
    statement: `Uma viga no plano tem 3 equações de equilíbrio. Cada apoio dá incógnitas: **rolete** e **cabo** dão 1, **pino** dá 2, **engaste** dá 3. Cada **rótula** interna (viga Gerber) acrescenta uma equação (momento zero na rótula). O grau de hiperestaticidade é

$$ g = r - 3 - \\text{rótulas}

e a viga é **hipostática** se g < 0, **isostática** se g = 0 e **hiperestática** se g > 0.

Escreva **estaticidade(apoios, rotulas)**, com apoios uma lista de nomes como {"pino", "rolete"}, que devolve **{ r = ..., g = ..., tipo = ... }**, com tipo igual a "hipostática", "isostática" ou "hiperestática". Com um nome de apoio desconhecido, devolva **nil**.

A contagem não pega vinculação mal feita (três roletes paralelos, por exemplo): ela é só a primeira conferência.`,
    functionName: "estaticidade",
    examples: [
      { args: [["pino", "rolete"], 0], note: "biapoiada: isostática" },
      { args: [["engaste", "rolete"], 0], note: "propagada: g = 1" },
    ],
    hidden: [
      { args: [["rolete", "rolete"], 0], note: "dois roletes: hipostática" },
      { args: [["engaste"], 0], note: "balanço: isostática" },
      { args: [["engaste", "pino", "rolete"], 1], note: "Gerber com uma rótula" },
      { args: [["pino", "mola"], 0], note: "apoio desconhecido" },
      { args: [["engaste", "engaste"], 0], note: "biengastada: g = 3" },
      { args: [["pino", "cabo", "rolete"], 2], note: "duas rótulas" },
      { args: [["pino", "pino"], 0], note: "pórtico biarticulado: g = 1" },
      { args: [["cabo", "pino", "rolete", "rolete"], 3], note: "três rótulas: hipostática" },
    ],
    tolerance: 0,
    hints: [
      "Uma tabela `{ rolete = 1, cabo = 1, pino = 2, engaste = 3 }` faz a contagem: `n[a]` é nil para nome desconhecido.",
      "Cada rótula é uma equação a mais: ela **diminui** g.",
      "Compare g com zero para escolher o texto, com os acentos.",
    ],
    reference: estaticidade,
  },
  // centroide
  {
    ...base,
    id: "estatica-cg-aeronave",
    topic: "centroide",
    title: "Centro de gravidade de uma aeronave carregada",
    difficulty: 1,
    statement: `Antes de decolar, o piloto confere se o centro de gravidade (CG) está dentro do envelope do fabricante. Cada item (avião vazio, piloto, passageiros, combustível, bagagem) é **{ W = peso em N, x = estação em m }**, medida a partir de uma referência no nariz.

$$ x_{CG} = \\dfrac{\\sum W_i\\,x_i}{\\sum W_i}

Escreva **cgAeronave(itens, xmin, xmax)** que devolve **{ W = ..., x = ..., ok = ... }**: peso total, posição do CG e **true** se xmin ≤ x ≤ xmax. Se o peso total for ≤ 0, devolva **nil**.`,
    functionName: "cgAeronave",
    examples: [
      { args: [[{ W: 7000, x: 2.1 }, { W: 800, x: 2.0 }, { W: 700, x: 2.9 }, { W: 600, x: 2.4 }], 2.0, 2.35], note: "dentro do envelope" },
      { args: [[{ W: 7000, x: 2.1 }, { W: 1500, x: 3.6 }], 2.0, 2.35], note: "bagagem demais atrás" },
    ],
    hidden: [
      { args: [[], 1, 2], note: "lista vazia" },
      { args: [[{ W: 5000, x: 1.8 }], 1.8, 2.2], note: "no limite: conta como dentro" },
      { args: [[{ W: 6500, x: 2.2 }, { W: 900, x: 1.2 }, { W: 400, x: 1.3 }], 2.0, 2.4], note: "CG à frente demais" },
      { args: [[{ W: 52000, x: 11.5 }, { W: 9000, x: 10.2 }, { W: 7000, x: 14.8 }, { W: 12000, x: 12.1 }], 11.0, 12.5], note: "avião maior" },
    ],
    tolerance: 1e-9,
    hints: [
      "Some o peso e o momento W·x no mesmo laço.",
      "O CG é momento dividido por peso, não pela quantidade de itens.",
      "Em Lua, `x >= xmin and x <= xmax` já é um booleano.",
    ],
    reference: cgAeronave,
  },
  {
    ...base,
    id: "estatica-centroide-poligono",
    topic: "centroide",
    title: "Centroide de um polígono pela fórmula do laço",
    difficulty: 2,
    statement: `Um polígono qualquer (a planta de um lote, uma chapa recortada) é dado pela lista de vértices **pts = { {x1, y1}, {x2, y2}, ... }** em ordem, horária ou anti-horária. Com c_i = x_i·y_{i+1} − x_{i+1}·y_i (o último vértice liga de volta ao primeiro):

$$ A = \\tfrac12\\sum c_i \\qquad \\bar x = \\dfrac{\\sum (x_i + x_{i+1})\\,c_i}{6A} \\qquad \\bar y = \\dfrac{\\sum (y_i + y_{i+1})\\,c_i}{6A}

Em ordem horária, A sai negativa, mas as divisões por A com sinal continuam certas.

Escreva **centroidePoligono(pts)** que devolve **{ A = ..., x = ..., y = ... }**, com A positiva. Com menos de 3 vértices ou |A| < 1e-12, devolva **nil**.`,
    functionName: "centroidePoligono",
    examples: [
      { args: [[[0, 0], [4, 0], [4, 2], [0, 2]]], note: "retângulo 4 × 2: centro em (2, 1)" },
      { args: [[[0, 0], [6, 0], [0, 3]]], note: "triângulo: (2, 1)" },
    ],
    hidden: [
      { args: [[[0, 0], [0, 2], [4, 2], [4, 0]]], note: "o mesmo retângulo em ordem horária" },
      { args: [[[0, 0], [1, 1]]], note: "dois pontos" },
      { args: [[[0, 0], [1, 1], [2, 2]]], note: "pontos alinhados: área zero" },
      { args: [[[0, 0], [6, 0], [6, 1], [1, 1], [1, 5], [0, 5]]], note: "cantoneira em L" },
      { args: [[[2, 1], [7, 2], [8, 6], [4, 8], [1, 5]]], note: "pentágono irregular" },
    ],
    tolerance: 1e-9,
    hints: [
      "O próximo vértice de i é `pts[i % n + 1]`: no último, ele volta ao primeiro.",
      "Some c, (x_i + x_{i+1})·c e (y_i + y_{i+1})·c no mesmo laço.",
      "Divida por 6A com o sinal de A; só a área devolvida usa `math.abs`.",
    ],
    reference: centroidePoligono,
  },
  {
    ...base,
    id: "estatica-centroide-figuras",
    topic: "centroide",
    title: "Figuras compostas com furos: o método da tabela",
    difficulty: 2,
    statement: `Uma chapa é montada com figuras básicas. Cada uma é uma tabela com **tipo** e posição (x0, y0), e **furo = true** quando é um recorte (área negativa):

- "retangulo": { b, h, x0, y0 }, canto inferior esquerdo em (x0, y0);
- "triangulo": { b, h, x0, y0 }, triângulo retângulo com o ângulo reto em (x0, y0), cateto b para +x e h para +y; centroide a b/3 e h/3 do canto;
- "semicirculo": { r, x0, y0 }, centro do diâmetro em (x0, y0), curva para cima; centroide a 4r/(3π) acima do diâmetro;
- "circulo": { r, x0, y0 }, centro em (x0, y0).

Escreva **centroideFiguras(figs)** que devolve **{ A = ..., x = ..., y = ... }**. Com tipo desconhecido ou área total ≤ 1e-12, devolva **nil**.`,
    functionName: "centroideFiguras",
    examples: [
      {
        args: [[{ tipo: "retangulo", b: 120, h: 80, x0: 0, y0: 0 }, { tipo: "semicirculo", r: 60, x0: 60, y0: 80 }]],
        note: "retângulo com um semicírculo em cima",
      },
      {
        args: [[{ tipo: "retangulo", b: 100, h: 100, x0: 0, y0: 0 }, { tipo: "circulo", r: 25, x0: 70, y0: 70, furo: true }]],
        note: "chapa com furo: o centroide foge do furo",
      },
    ],
    hidden: [
      { args: [[{ tipo: "triangulo", b: 90, h: 60, x0: 10, y0: 0 }]], note: "triângulo sozinho" },
      { args: [[{ tipo: "hexagono", b: 1, h: 1, x0: 0, y0: 0 }]], note: "tipo desconhecido" },
      {
        args: [[{ tipo: "retangulo", b: 50, h: 50, x0: 0, y0: 0 }, { tipo: "retangulo", b: 50, h: 50, x0: 0, y0: 0, furo: true }]],
        note: "furo do tamanho da chapa: área zero",
      },
      {
        args: [
          [
            { tipo: "retangulo", b: 200, h: 150, x0: 0, y0: 0 },
            { tipo: "triangulo", b: 100, h: 150, x0: 200, y0: 0 },
            { tipo: "semicirculo", r: 40, x0: 100, y0: 0, furo: true },
            { tipo: "circulo", r: 20, x0: 50, y0: 110, furo: true },
          ],
        ],
        note: "quatro figuras, dois furos",
      },
    ],
    tolerance: 1e-9,
    hints: [
      "Uma cadeia `if ... elseif ... else return nil end` calcula a área e o centroide de cada tipo.",
      "Furo: troque o sinal da área antes de somar. O momento dele também sai negativo.",
      "x̄ = Σ a·cx / Σ a e ȳ = Σ a·cy / Σ a, como na tabela feita à mão.",
    ],
    reference: centroideFiguras,
  },
  {
    ...base,
    id: "estatica-forca-comporta",
    topic: "centroide",
    title: "Força da água numa comporta vertical",
    difficulty: 1,
    statement: `Uma comporta retangular vertical, de largura **b** (m), vai da profundidade **d1** até **d2** (m, d2 > d1 ≥ 0). A pressão da água cresce com a profundidade, p = γ·y, com γ = 1000·9,81 N/m³. O diagrama de pressão é um trapézio (um triângulo se d1 = 0), e a força resultante passa pelo **centroide do diagrama**, não pelo centro da comporta:

$$ F = \\dfrac{\\gamma\\,b\\,(d_2^2 - d_1^2)}{2} \\qquad y_p = \\dfrac{2\\,(d_2^3 - d_1^3)}{3\\,(d_2^2 - d_1^2)}

Escreva **forcaComporta(d1, d2, b)** que devolve **{ F = ..., yp = ... }**: a força em N e a profundidade do ponto de aplicação em m.`,
    functionName: "forcaComporta",
    examples: [
      { args: [0, 3, 2], note: "da superfície até 3 m: força a 2 m de profundidade" },
      { args: [2, 5, 1.5], note: "comporta afundada: trapézio" },
    ],
    hidden: [
      { args: [0, 1, 1], note: "1 m por 1 m" },
      { args: [10, 11, 4], note: "funda e baixa: quase no meio" },
      { args: [0.5, 8, 3], note: "caso geral" },
    ],
    tolerance: 1e-9,
    hints: [
      "F = γ·b·∫y dy entre d1 e d2.",
      "O ponto de aplicação é o centroide do diagrama de pressão: momento ∫y² dy dividido por ∫y dy.",
      "Se a comporta é funda e baixa, o diagrama é quase um retângulo e yp fica quase no meio.",
    ],
    reference: forcaComporta,
  },
  // centroide por integração
  {
    ...base,
    id: "estatica-centroide-potencia",
    topic: "centroide-integracao",
    title: "Centroide da região sob y = h·(x/b)ⁿ",
    difficulty: 1,
    statement: `A região sob a curva y = h·(x/b)ⁿ, de x = 0 até x = b, cobre vários casos com uma fórmula só: n = 0 é um retângulo, n = 1 um triângulo, n = 2 o tímpano parabólico. Integrando com faixas verticais:

$$ A = \\dfrac{b\\,h}{n+1} \\qquad \\bar x = \\dfrac{(n+1)\\,b}{n+2} \\qquad \\bar y = \\dfrac{(n+1)\\,h}{2\\,(2n+1)}

Escreva **centroideCurva(b, h, n)** que devolve **{ A = ..., x = ..., y = ... }**, com n ≥ 0.`,
    functionName: "centroideCurva",
    examples: [
      { args: [3, 2, 2], note: "tímpano parabólico: x̄ = 3b/4" },
      { args: [6, 3, 1], note: "triângulo: x̄ = 2b/3, ȳ = h/3" },
    ],
    hidden: [
      { args: [4, 5, 0], note: "retângulo: centro" },
      { args: [2, 2, 0.5], note: "raiz quadrada" },
      { args: [10, 1, 7], note: "curva muito fechada: x̄ perto de b" },
    ],
    tolerance: 1e-9,
    hints: [
      "Faixa vertical: dA = y dx, com braço x para Qy e y/2 para Qx.",
      "Para n = 0 as fórmulas devem dar o centro do retângulo: é a primeira conferência.",
      "Quanto maior n, mais a área se concentra perto de x = b.",
    ],
    reference: centroideCurva,
  },
  {
    ...base,
    id: "estatica-complemento",
    topic: "centroide-integracao",
    title: "O complemento: área acima da curva",
    difficulty: 2,
    statement: `O **complemento** é a região entre a curva y = h·(x/b)ⁿ e a reta y = h, para 0 ≤ x ≤ b: o retângulo b × h menos a região sob a curva. Em vez de integrar de novo, faça a tabela com duas linhas: o retângulo (área positiva) e a região sob a curva (área negativa), cujos A, x̄ e ȳ são os do problema anterior.

Escreva **complemento(b, h, n)** que devolve **{ A = ..., x = ..., y = ... }**. Se a área do complemento for menor que 1e-12 (n = 0), devolva **nil**.`,
    functionName: "complemento",
    examples: [
      { args: [3, 2, 2], note: "complemento parabólico: x̄ = 3b/8, ȳ = 3h/5" },
      { args: [4, 4, 1], note: "triângulo de cima" },
    ],
    hidden: [
      { args: [5, 5, 0], note: "n = 0: não sobra área" },
      { args: [2, 6, 3], note: "cúbica" },
      { args: [8, 1, 0.5], note: "raiz quadrada: o complemento é pequeno" },
    ],
    tolerance: 1e-9,
    hints: [
      "Retângulo: área b·h com centroide em (b/2, h/2).",
      "Subtraia os **momentos** (área × coordenada) das partes e só depois divida pela área do complemento.",
      "Subtrair as coordenadas dos centroides direto não dá o centroide da diferença.",
    ],
    reference: complemento,
  },
  {
    ...base,
    id: "estatica-centroide-simpson",
    topic: "centroide-integracao",
    title: "Centroide de uma forma irregular pela regra de Simpson",
    difficulty: 3,
    statement: `Sem fórmula para o contorno, mede-se a altura **ys** da forma em pontos igualmente espaçados de **dx**, a partir de x = 0 (o primeiro elemento de ys é a altura em x = 0). A regra de Simpson integra com pesos 1, 4, 2, 4, …, 2, 4, 1 vezes dx/3, e exige um número **par** de intervalos.

$$ A = \\int y\\,dx \\qquad Q_y = \\int x\\,y\\,dx \\qquad Q_x = \\int \\dfrac{y^2}{2}\\,dx

Escreva **centroideSimpson(ys, dx)** que devolve **{ A = ..., x = Qy/A, y = Qx/A }**. Se o número de intervalos (#ys − 1) for ímpar ou menor que 2, ou se A ≤ 1e-12, devolva **nil**.

Simpson é exato para polinômios até grau 3, o que serve de teste.`,
    functionName: "centroideSimpson",
    examples: [
      { args: [[0, 0.5, 1, 1.5, 2], 0.5], note: "triângulo y = x de 0 a 2: x̄ = 4/3" },
      { args: [[4, 3.75, 3, 1.75, 0], 0.5], note: "y = 4 − x² de 0 a 2" },
    ],
    hidden: [
      { args: [[1, 2, 3, 4], 1], note: "3 intervalos: ímpar" },
      { args: [[5], 1], note: "um ponto só" },
      { args: [[0, 0, 0], 2], note: "área zero" },
      { args: [[2, 2, 2, 2, 2, 2, 2], 1.5], note: "retângulo" },
      { args: [[0, 1.2, 2.1, 2.6, 2.9, 3.1, 3.0, 2.4, 1.0], 0.75], note: "perfil medido no campo" },
    ],
    tolerance: 1e-9,
    hints: [
      "Em Lua a lista começa em 1: a altura no ponto i (i = 0 … N) é `ys[i + 1]`.",
      "Peso 1 nas pontas (i = 0 e i = N), 4 nos ímpares e 2 nos pares do meio.",
      "Some p·y, p·x·y e p·y²/2 com o mesmo peso e multiplique as três somas por dx/3 no fim.",
    ],
    reference: centroideSimpson,
  },
  // momento de inércia
  {
    ...base,
    id: "estatica-eixo-tubular",
    topic: "momento-inercia",
    title: "Eixo de transmissão: tubo ou maciço?",
    difficulty: 1,
    statement: `Um eixo de seção circular vazada tem diâmetro externo **D** e interno **d** (mm; d = 0 é o eixo maciço). O momento polar J mede a resistência à torção, e o momento de inércia em relação a um diâmetro é I = J/2:

$$ A = \\dfrac{\\pi(D^2 - d^2)}{4} \\qquad J = \\dfrac{\\pi(D^4 - d^4)}{32} \\qquad r = \\sqrt{I/A}

Escreva **eixoTubular(D, d)** que devolve **{ A = ..., I = ..., J = ..., r = ... }** (mm², mm⁴, mm⁴, mm). Se d < 0 ou d ≥ D, devolva **nil**.

Compare um tubo com um maciço de mesma área: o tubo tem J bem maior, porque o material fica longe do centro.`,
    functionName: "eixoTubular",
    examples: [
      { args: [60, 0], note: "maciço" },
      { args: [80, 60], note: "tubo com quase a mesma área do maciço de 53 mm" },
    ],
    hidden: [
      { args: [50, 50], note: "parede nula: inválido" },
      { args: [40, -5], note: "diâmetro interno negativo" },
      { args: [100, 90], note: "tubo de parede fina" },
      { args: [25.4, 12.7], note: "1 polegada com furo de meia" },
    ],
    tolerance: 1e-9,
    hints: [
      "Subtraia as potências, não a diferença elevada: D⁴ − d⁴ ≠ (D − d)⁴.",
      "Pela simetria, Ix = Iy e J = Ix + Iy, então I = J/2.",
      "O raio de giração usa a área da coroa, não a do círculo cheio.",
    ],
    reference: eixoTubular,
  },
  {
    ...base,
    id: "estatica-perfil-i",
    topic: "momento-inercia",
    title: "Propriedades de um perfil I",
    difficulty: 2,
    statement: `Um perfil I tem duas mesas de **bf × tf** e uma alma de altura livre **hw** e espessura **tw** (mm). A altura total é d = hw + 2tf. Em vez de somar três retângulos com Steiner, dá para subtrair: o retângulo cheio bf × d menos os dois vazios ao lado da alma.

$$ I_x = \\dfrac{b_f\\,d^3}{12} - \\dfrac{(b_f - t_w)\\,h_w^3}{12} \\qquad I_y = 2\\,\\dfrac{t_f\\,b_f^3}{12} + \\dfrac{h_w\\,t_w^3}{12}

Escreva **perfilI(bf, tf, hw, tw)** que devolve **{ A = ..., Ix = ..., Iy = ..., rx = ..., ry = ... }** (mm², mm⁴, mm⁴, mm, mm), com os raios de giração r = √(I/A).`,
    functionName: "perfilI",
    examples: [
      { args: [200, 15, 300, 10], note: "perfil soldado 200 × 330" },
      { args: [100, 10, 100, 100], note: "alma da largura da mesa: retângulo 100 × 120" },
    ],
    hidden: [
      { args: [150, 12, 250, 8], note: "perfil leve" },
      { args: [300, 25, 500, 16], note: "perfil pesado" },
      { args: [180, 9.5, 280, 6.3], note: "espessuras quebradas" },
    ],
    tolerance: 1e-9,
    hints: [
      "Em Ix, o vazio tem largura bf − tw: a alma continua lá.",
      "Iy é a soma das três peças, todas com centroide no eixo y: não há Steiner.",
      "Ix ≫ Iy: é por isso que a viga I trabalha de pé.",
    ],
    reference: perfilI,
  },
  {
    ...base,
    id: "estatica-flambagem",
    topic: "momento-inercia",
    title: "Carga crítica de Euler de uma coluna retangular",
    difficulty: 2,
    statement: `Uma coluna de seção **b × h** (mm), comprimento **L** (mm) e módulo de elasticidade **E** (MPa = N/mm²) flamba quando a carga chega à carga crítica de Euler. Ela flamba em torno do eixo de **menor** momento de inércia, e as condições de apoio entram pelo fator de comprimento efetivo **K** (1 biarticulada, 0,5 biengastada, 0,7 engaste-articulação, 2 engaste-livre):

$$ P_{cr} = \\dfrac{\\pi^2\\,E\\,I_{min}}{(K\\,L)^2}

Escreva **cargaEuler(E, b, h, L, K)** que devolve **{ Imin = ..., Pcr = ... }** (mm⁴ e N).`,
    functionName: "cargaEuler",
    examples: [
      { args: [12000, 100, 150, 3000, 1], note: "pilar de madeira biarticulado" },
      { args: [200000, 50, 50, 2000, 2], note: "barra de aço quadrada em balanço" },
    ],
    hidden: [
      { args: [12000, 150, 100, 3000, 1], note: "b e h trocados: mesma carga" },
      { args: [70000, 30, 60, 1500, 0.5], note: "alumínio biengastado" },
      { args: [200000, 20, 120, 4000, 0.7], note: "chapa: flamba pela espessura" },
    ],
    tolerance: 1e-9,
    hints: [
      "Calcule os dois momentos de inércia, b·h³/12 e h·b³/12, e fique com o menor.",
      "K multiplica L **antes** de elevar ao quadrado: (K·L)².",
      "A madeira de cutelo resiste melhor à flexão, mas a coluna flamba pelo lado fino.",
    ],
    reference: cargaEuler,
  },
  {
    ...base,
    id: "estatica-inercia-curva",
    topic: "momento-inercia",
    title: "Momentos de inércia da região sob y = h·(x/b)ⁿ",
    difficulty: 2,
    statement: `Para a região sob y = h·(x/b)ⁿ, de 0 a b, a integração com faixas verticais dá, em relação aos eixos x (a base) e y:

$$ I_x = \\int \\dfrac{y^3}{3}\\,dx = \\dfrac{h^3\\,b}{3\\,(3n+1)} \\qquad I_y = \\int x^2\\,y\\,dx = \\dfrac{h\\,b^3}{n+3}

Para levar Ix ao eixo horizontal que passa pelo centroide, use Steiner ao contrário, com A = bh/(n+1) e ȳ = (n+1)h/(2(2n+1)):

$$ \\bar I_x = I_x - A\\,\\bar y^2

Escreva **inerciaCurva(b, h, n)** que devolve **{ Ix = ..., Iy = ..., Ixc = ... }**.`,
    functionName: "inerciaCurva",
    examples: [
      { args: [6, 3, 1], note: "triângulo: Ixc = bh³/36" },
      { args: [4, 2, 0], note: "retângulo: Ixc = bh³/12" },
    ],
    hidden: [
      { args: [3, 2, 2], note: "tímpano parabólico" },
      { args: [10, 4, 0.5], note: "raiz quadrada" },
      { args: [1, 1, 5], note: "curva fechada" },
    ],
    tolerance: 1e-9,
    hints: [
      "A faixa vertical é um retângulo de largura dx e altura y: em relação à base, dIx = y³/3 dx.",
      "Para Iy, todo o material da faixa está à distância x do eixo y: dIy = x²·y dx.",
      "Steiner sempre **soma** ao se afastar do centroide; voltando a ele, subtrai.",
    ],
    reference: inerciaCurva,
  },
  // produto de inércia
  {
    ...base,
    id: "estatica-girar-eixos",
    topic: "produto-inercia",
    title: "Momentos de inércia em eixos girados",
    difficulty: 1,
    statement: `Conhecidos **Ix**, **Iy** e **Ixy** em relação aos eixos x, y, os valores nos eixos u, v girados de **thetaDeg** (anti-horário, de x para u) são

$$ I_u = \\dfrac{I_x+I_y}{2} + \\dfrac{I_x-I_y}{2}\\cos 2\\theta - I_{xy}\\,\\operatorname{sen} 2\\theta

$$ I_v = \\dfrac{I_x+I_y}{2} - \\dfrac{I_x-I_y}{2}\\cos 2\\theta + I_{xy}\\,\\operatorname{sen} 2\\theta

$$ I_{uv} = \\dfrac{I_x-I_y}{2}\\operatorname{sen} 2\\theta + I_{xy}\\cos 2\\theta

Escreva **girarEixos(Ix, Iy, Ixy, thetaDeg)** que devolve **{ Iu = ..., Iv = ..., Iuv = ... }**. Confira: Iu + Iv = Ix + Iy para qualquer θ.`,
    functionName: "girarEixos",
    examples: [
      { args: [500, 200, 0, 30], note: "eixos principais girados de 30°" },
      { args: [300, 300, -150, 45], note: "a 45°, Iuv volta a zero" },
    ],
    hidden: [
      { args: [800, 300, 120, 0], note: "θ = 0: nada muda" },
      { args: [800, 300, 120, 90], note: "θ = 90°: Ix e Iy trocam e Ixy muda de sinal" },
      { args: [1.2e6, 4.5e5, -3.1e5, -25], note: "cantoneira, giro horário" },
      { args: [640, 210, 180, 67.5], note: "caso geral" },
    ],
    tolerance: 1e-9,
    hints: [
      "Todas as funções trigonométricas usam o ângulo **dobrado**, 2θ, em radianos.",
      "Calcule a média (Ix+Iy)/2 e a semidiferença (Ix−Iy)/2 uma vez só.",
      "Com Ixy > 0, girar no sentido anti-horário diminui Iu: o sinal do termo é negativo.",
    ],
    reference: girarEixos,
  },
  {
    ...base,
    id: "estatica-produto-composto",
    topic: "produto-inercia",
    title: "Produto de inércia de uma cantoneira por retângulos",
    difficulty: 2,
    statement: `Uma seção feita de retângulos **{ b = ..., h = ..., x0 = ..., y0 = ... }** (canto inferior esquerdo em (x0, y0), mm) não tem eixo de simetria em geral, como a cantoneira em L e o perfil Z. Em relação ao centroide C da seção:

$$ \\bar I_x = \\sum\\left(\\dfrac{b\\,h^3}{12} + a\\,d_y^2\\right) \\qquad \\bar I_y = \\sum\\left(\\dfrac{h\\,b^3}{12} + a\\,d_x^2\\right) \\qquad \\bar I_{xy} = \\sum a\\,d_x\\,d_y

onde (dx, dy) vai de C até o centroide de cada retângulo. O produto de inércia do próprio retângulo em relação ao centroide dele é zero, por simetria.

Escreva **produtoComposto(rets)** que devolve **{ x = ..., y = ..., Ix = ..., Iy = ..., Ixy = ... }**. Com lista vazia, devolva **nil**. O resultado alimenta o problema dos eixos principais.`,
    functionName: "produtoComposto",
    examples: [
      { args: [[{ b: 10, h: 100, x0: 0, y0: 0 }, { b: 90, h: 10, x0: 10, y0: 0 }]], note: "cantoneira 100 × 100 × 10: Ixy negativo" },
      { args: [[{ b: 40, h: 60, x0: 0, y0: 0 }]], note: "retângulo sozinho: Ixy = 0" },
    ],
    hidden: [
      { args: [[]], note: "sem retângulos" },
      {
        args: [[{ b: 60, h: 10, x0: 0, y0: 140 }, { b: 10, h: 130, x0: 50, y0: 10 }, { b: 60, h: 10, x0: 50, y0: 0 }]],
        note: "perfil Z",
      },
      { args: [[{ b: 100, h: 10, x0: 0, y0: 0 }, { b: 10, h: 70, x0: 0, y0: 10 }]], note: "cantoneira de abas desiguais" },
      { args: [[{ b: 120, h: 12, x0: 0, y0: 0 }, { b: 12, h: 88, x0: 54, y0: 12 }]], note: "perfil T: simétrico, Ixy = 0" },
    ],
    tolerance: 1e-9,
    hints: [
      "Dois laços: o primeiro acha a área e o centroide; o segundo, com o centroide já pronto, soma as inércias.",
      "dx e dy são do centroide **de cada retângulo** (x0 + b/2, y0 + h/2) até o centroide da seção.",
      "Sinais: no L com as abas para +x e +y, as duas peças ficam em quadrantes opostos de sinal negativo, e Ixy < 0.",
    ],
    reference: produtoComposto,
  },
];
