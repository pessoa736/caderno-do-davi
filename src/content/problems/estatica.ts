import type { Problem } from "../types.ts";

// ---------- helpers do gabarito (puros, sem dependências) ----------
type Forca2 = { F: number; thetaDeg: number };
type ForcaPonto = { p: number[]; F: number[] };
type Carga = { P: number; a: number };

const RAD = Math.PI / 180;
const zap = (v: number): number => (Math.abs(v) < 1e-9 ? 0 : v);

function resultante(forcas: Forca2[]): { Fr: number; thetaDeg: number } {
  let rx = 0;
  let ry = 0;
  for (const f of forcas) {
    rx += f.F * Math.cos(f.thetaDeg * RAD);
    ry += f.F * Math.sin(f.thetaDeg * RAD);
  }
  rx = zap(rx);
  ry = zap(ry);
  const Fr = Math.hypot(rx, ry);
  if (Fr < 1e-9) return { Fr: 0, thetaDeg: 0 };
  let t = Math.atan2(ry, rx) / RAD;
  if (t < 0) t += 360;
  if (t >= 360) t -= 360;
  return { Fr, thetaDeg: t + 0 };
}

function forcaNoCabo(F: number, A: number[], B: number[]): { vetor: number[]; angulos: number[] } | null {
  const r = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
  const L = Math.hypot(r[0], r[1], r[2]);
  if (L < 1e-12) return null;
  const u = r.map((c) => c / L);
  return {
    vetor: u.map((c) => F * c + 0),
    angulos: u.map((c) => Math.acos(Math.min(1, Math.max(-1, c))) / RAD),
  };
}

function tracoes(W: number, theta1Deg: number, theta2Deg: number): number[] {
  const t1 = theta1Deg * RAD;
  const t2 = theta2Deg * RAD;
  const s = Math.sin(t1 + t2);
  return [(W * Math.cos(t2)) / s, (W * Math.cos(t1)) / s];
}

function resolver2x2(A: number[][], b: number[]): number[] | null {
  const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  if (Math.abs(det) < 1e-12) return null;
  const x = (b[0] * A[1][1] - A[0][1] * b[1]) / det;
  const y = (A[0][0] * b[1] - b[0] * A[1][0]) / det;
  return [x + 0, y + 0];
}

function momento2D(O: number[], forcas: ForcaPonto[]): number {
  let M = 0;
  for (const f of forcas) {
    const rx = f.p[0] - O[0];
    const ry = f.p[1] - O[1];
    M += rx * f.F[1] - ry * f.F[0];
  }
  return M + 0;
}

function momento3D(O: number[], A: number[], F: number[]): number[] {
  const r = [A[0] - O[0], A[1] - O[1], A[2] - O[2]];
  return [r[1] * F[2] - r[2] * F[1] + 0, r[2] * F[0] - r[0] * F[2] + 0, r[0] * F[1] - r[1] * F[0] + 0];
}

function reacoesViga(L: number, cargas: Carga[], w: number): { RA: number; RB: number } {
  let soma = w * L;
  let mom = (w * L * L) / 2;
  for (const c of cargas) {
    soma += c.P;
    mom += c.P * c.a;
  }
  const RB = mom / L;
  return { RA: soma - RB + 0, RB: RB + 0 };
}

function momentoFletorMax(L: number, cargas: Carga[], w: number): number {
  const { RA } = reacoesViga(L, cargas, w);
  const M = (x: number): number => {
    let m = RA * x - (w * x * x) / 2;
    for (const c of cargas) if (c.a < x) m -= c.P * (x - c.a);
    return m;
  };
  const xs = [0, L, ...cargas.map((c) => c.a)];
  if (w > 0) {
    const ord = [...cargas].sort((p, q) => p.a - q.a);
    let S = 0;
    xs.push(Math.min(L, Math.max(0, RA / w)));
    for (const c of ord) {
      S += c.P;
      xs.push(Math.min(L, Math.max(0, (RA - S) / w)));
    }
  }
  let best = 0;
  for (const x of xs) best = Math.max(best, M(x));
  return best;
}

// ---------- seções planas: centroide, inércia, eixos principais ----------
type Parte = { A: number; x: number; y: number };
type Retangulo = { b: number; h: number; y: number; furo?: boolean };

function centroideComposto(partes: Parte[]): { A: number; x: number; y: number } | null {
  let A = 0;
  let Qx = 0;
  let Qy = 0;
  for (const p of partes) {
    A += p.A;
    Qx += p.A * p.y;
    Qy += p.A * p.x;
  }
  if (A <= 1e-12) return null;
  return { A, x: Qy / A, y: Qx / A };
}

// Faixas entre pontos consecutivos: retângulo de altura média, centroide a meia largura e meia altura.
function formaIrregular(xs: number[], ys: number[]): { A: number; x: number; y: number } | null {
  let A = 0;
  let Qx = 0;
  let Qy = 0;
  for (let i = 0; i + 1 < xs.length; i++) {
    const dx = xs[i + 1] - xs[i];
    const h = (ys[i] + ys[i + 1]) / 2;
    const dA = h * dx;
    A += dA;
    Qy += (dA * (xs[i] + xs[i + 1])) / 2;
    Qx += (dA * h) / 2;
  }
  if (A <= 1e-12) return null;
  return { A, x: Qy / A, y: Qx / A };
}

// Steiner duas vezes: sobe até a base (Ī + A·y²) e desce ao centroide (− A·yC²).
function inerciaComposta(partes: Retangulo[]): { A: number; yC: number; Ix: number } | null {
  let A = 0;
  let Q = 0;
  let Ib = 0;
  for (const p of partes) {
    const s = p.furo ? -1 : 1;
    const a = s * p.b * p.h;
    A += a;
    Q += a * p.y;
    Ib += (s * p.b * p.h ** 3) / 12 + a * p.y ** 2;
  }
  if (A <= 1e-12) return null;
  const yC = Q / A;
  return { A, yC, Ix: Ib - A * yC ** 2 };
}

function eixosPrincipais(Ix: number, Iy: number, Ixy: number): { I1: number; I2: number; thetaDeg: number } {
  const media = (Ix + Iy) / 2;
  const R = Math.sqrt(((Ix - Iy) / 2) ** 2 + Ixy ** 2);
  const theta = (0.5 * Math.atan2(-2 * Ixy, Ix - Iy)) / RAD;
  return { I1: media + R, I2: media - R, thetaDeg: theta + 0 };
}

// ---------- problemas ----------
export const estaticaProblems: Problem[] = [
  {
    id: "estatica-resultante-forcas",
    subject: "estatica",
    topic: "vetores-forca",
    title: "Resultante de forças coplanares",
    difficulty: 1,
    statement: `Um olhal recebe várias forças no plano xy. Cada força é dada por seu módulo **F** (N) e pelo ângulo **thetaDeg** (graus), medido a partir do eixo +x no sentido anti-horário (pode vir negativo ou maior que 360).

Escreva **resultante(forcas)**, onde forcas é um array de objetos { F, thetaDeg }, que retorna o objeto:

$$ \\{\\ \\texttt{Fr},\\ \\texttt{thetaDeg}\\ \\}

- **Fr**: módulo da resultante, em N.
- **thetaDeg**: direção da resultante em graus, no intervalo [0, 360).

Convenções obrigatórias (para evitar ruído numérico):

- Depois de somar, trate como zero qualquer componente Rx ou Ry com valor absoluto menor que 1e-9.
- Se Fr < 1e-9 (inclusive lista vazia), retorne { Fr: 0, thetaDeg: 0 }.`,
    functionName: "resultante",
    starter: `/**
 * Resultante de forças coplanares.
 * @param {{F: number, thetaDeg: number}[]} forcas  módulo em N, ângulo em graus a partir de +x (anti-horário)
 * @returns {{Fr: number, thetaDeg: number}}  módulo em N e ângulo em [0, 360)
 */
function resultante(forcas) {
  // TODO
}
`,
    examples: [
      { args: [[{ F: 200, thetaDeg: 30 }, { F: 150, thetaDeg: 135 }]], note: "exemplo resolvido: ≈ 216,7 N a 71,95°" },
      { args: [[{ F: 30, thetaDeg: 0 }, { F: 40, thetaDeg: 90 }]], note: "perpendiculares: 50 N" },
      { args: [[{ F: 10, thetaDeg: 0 }, { F: 10, thetaDeg: 120 }]], note: "120° entre forças iguais" },
    ],
    hidden: [
      { args: [[]], note: "lista vazia" },
      { args: [[{ F: 50, thetaDeg: 180 }]], note: "força única a 180°" },
      { args: [[{ F: 80, thetaDeg: 270 }]], note: "força para baixo" },
      { args: [[{ F: 100, thetaDeg: 30 }, { F: 100, thetaDeg: -30 }]], note: "simetria: resultante em +x" },
      { args: [[{ F: 25, thetaDeg: 45 }, { F: 25, thetaDeg: 225 }]], note: "forças opostas se anulam" },
      { args: [[{ F: 120, thetaDeg: -45 }, { F: 60, thetaDeg: 400 }, { F: 90, thetaDeg: 200 }]], note: "ângulos fora de [0,360)" },
    ],
    tolerance: 1e-3,
    hints: [
      `Decomponha cada força: Fx = F·cos θ e Fy = F·sen θ (converta graus para radianos: θ·π/180).`,
      `Some as componentes, zere as que tiverem módulo < 1e-9 e use Math.hypot(Rx, Ry) para o módulo.`,
      `Use Math.atan2(Ry, Rx), que devolve ângulo em (−180°, 180°]; some 360 se der negativo.`,
    ],
    reference: (forcas: Forca2[]) => resultante(forcas),
    solution: `function resultante(forcas) {
  const RAD = Math.PI / 180;
  let rx = 0, ry = 0;
  for (const f of forcas) {
    rx += f.F * Math.cos(f.thetaDeg * RAD);
    ry += f.F * Math.sin(f.thetaDeg * RAD);
  }
  if (Math.abs(rx) < 1e-9) rx = 0;
  if (Math.abs(ry) < 1e-9) ry = 0;
  const Fr = Math.hypot(rx, ry);
  if (Fr < 1e-9) return { Fr: 0, thetaDeg: 0 };
  let t = Math.atan2(ry, rx) / RAD;
  if (t < 0) t += 360;
  if (t >= 360) t -= 360;
  return { Fr, thetaDeg: t + 0 };
}
`,
  },
  {
    id: "estatica-forca-no-cabo",
    subject: "estatica",
    topic: "vetores-forca",
    title: "Força em um cabo 3D e ângulos diretores",
    difficulty: 2,
    statement: `Um cabo com tração **F** (N) vai do ponto **A** ao ponto **B** (coordenadas [x, y, z] em metros). A força que o cabo exerce sobre o corpo preso em A aponta de A para B.

Escreva **forcaNoCabo(F, A, B)** que retorna:

$$ \\{\\ \\texttt{vetor}: [F_x, F_y, F_z],\\ \\texttt{angulos}: [\\alpha, \\beta, \\gamma]\\ \\}

- **vetor**: componentes da força em N, F·r_AB/|r_AB|.
- **angulos**: ângulos diretores em graus (entre 0 e 180), com cos α = Fx/F etc.
- Se A e B coincidirem (|r_AB| < 1e-12), retorne **null**.
- Ao calcular arccos, limite o argumento ao intervalo [−1, 1] para evitar NaN por arredondamento.`,
    functionName: "forcaNoCabo",
    starter: `/**
 * Força de um cabo que vai de A para B.
 * @param {number} F  tração em N (F > 0)
 * @param {number[]} A  [x, y, z] em m
 * @param {number[]} B  [x, y, z] em m
 * @returns {{vetor: number[], angulos: number[]} | null}
 */
function forcaNoCabo(F, A, B) {
  // TODO
}
`,
    examples: [
      { args: [500, [0, 0, 6], [3, 2, 0]], note: "exemplo resolvido: |r| = 7 m" },
      { args: [130, [0, 0, 0], [3, 4, 12]], note: "|r| = 13 m" },
    ],
    hidden: [
      { args: [100, [1, 1, 1], [1, 1, 1]], note: "pontos coincidentes" },
      { args: [250, [0, 0, 10], [0, 0, 0]], note: "cabo vertical para baixo: γ = 180°" },
      { args: [90, [2, 0, 0], [5, 0, 0]], note: "ao longo de +x: α = 0°" },
      { args: [1000, [-2, 3, 8], [4, -1, 0]], note: "coordenadas negativas" },
      { args: [75, [0, 0, 0], [-1, -1, -1]], note: "diagonal negativa" },
    ],
    tolerance: 1e-3,
    hints: [
      `Monte r = B − A componente a componente e calcule |r| com Math.hypot.`,
      `u = r/|r| é o vetor unitário; o vetor força é F·u.`,
      `Os ângulos diretores saem de u: α = arccos(ux), β = arccos(uy), γ = arccos(uz), convertidos para graus.`,
    ],
    reference: (F: number, A: number[], B: number[]) => forcaNoCabo(F, A, B),
    solution: `function forcaNoCabo(F, A, B) {
  const r = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
  const L = Math.hypot(r[0], r[1], r[2]);
  if (L < 1e-12) return null;
  const u = r.map((c) => c / L);
  return {
    vetor: u.map((c) => F * c + 0),
    angulos: u.map((c) => Math.acos(Math.min(1, Math.max(-1, c))) * 180 / Math.PI),
  };
}
`,
  },
  {
    id: "estatica-tracoes-dois-cabos",
    subject: "estatica",
    topic: "equilibrio-particula",
    title: "Trações em dois cabos",
    difficulty: 1,
    statement: `Um peso **W** (N) está pendurado num nó sustentado por dois cabos: o cabo 1 sobe para a **esquerda** formando **theta1Deg** com a horizontal e o cabo 2 sobe para a **direita** formando **theta2Deg** com a horizontal.

Escreva **tracoes(W, theta1Deg, theta2Deg)** que retorna **[T1, T2]** em N.

Garantias de entrada: 0 ≤ θ₁ ≤ 90, 0 ≤ θ₂ ≤ 90 e 0 < θ₁ + θ₂ < 180 (o sistema tem solução única).

Monte o DCL do nó e use ΣFx = 0 e ΣFy = 0.`,
    functionName: "tracoes",
    starter: `/**
 * Trações em dois cabos que sustentam um peso.
 * @param {number} W  peso em N
 * @param {number} theta1Deg  ângulo do cabo 1 (esquerda) com a horizontal, em graus
 * @param {number} theta2Deg  ângulo do cabo 2 (direita) com a horizontal, em graus
 * @returns {number[]} [T1, T2] em N
 */
function tracoes(W, theta1Deg, theta2Deg) {
  // TODO
}
`,
    examples: [
      { args: [981, 30, 60], note: "exemplo resolvido: [490,5; 849,6]" },
      { args: [200, 45, 45], note: "simétrico" },
    ],
    hidden: [
      { args: [50, 5, 5], note: "cabos quase horizontais" },
      { args: [100, 90, 30], note: "cabo 1 vertical: T2 = 0" },
      { args: [300, 0, 45], note: "cabo 1 horizontal" },
      { args: [1500, 20, 75], note: "assimétrico" },
      { args: [0, 30, 40], note: "sem carga" },
    ],
    tolerance: 1e-3,
    hints: [
      `ΣFx = 0: −T1·cos θ1 + T2·cos θ2 = 0. ΣFy = 0: T1·sen θ1 + T2·sen θ2 − W = 0.`,
      `Isole T2 na primeira equação e substitua na segunda.`,
      `A solução fechada é T1 = W·cos θ2 / sen(θ1 + θ2) e T2 = W·cos θ1 / sen(θ1 + θ2).`,
    ],
    reference: (W: number, a: number, b: number) => tracoes(W, a, b),
    solution: `function tracoes(W, theta1Deg, theta2Deg) {
  const RAD = Math.PI / 180;
  const t1 = theta1Deg * RAD, t2 = theta2Deg * RAD;
  const s = Math.sin(t1 + t2);
  return [W * Math.cos(t2) / s, W * Math.cos(t1) / s];
}
`,
  },
  {
    id: "estatica-sistema-2x2",
    subject: "estatica",
    topic: "equilibrio-particula",
    title: "Sistema 2×2 por Cramer",
    difficulty: 2,
    statement: `As equações de equilíbrio de uma partícula em 2D formam um sistema linear nas duas incógnitas:

$$ a_{11}\\,x + a_{12}\\,y = b_1

$$ a_{21}\\,x + a_{22}\\,y = b_2

Escreva **resolver2x2(A, b)**, com A = [[a11, a12], [a21, a22]] e b = [b1, b2], que retorna **[x, y]** pela regra de Cramer.

- det = a11·a22 − a12·a21.
- Se |det| < 1e-12, o sistema é singular (por exemplo, dois cabos colineares): retorne **null**.

Essa função servirá depois para qualquer par de equações de equilíbrio.`,
    functionName: "resolver2x2",
    starter: `/**
 * Resolve A·[x, y] = b por Cramer.
 * @param {number[][]} A  [[a11, a12], [a21, a22]]
 * @param {number[]} b  [b1, b2]
 * @returns {number[] | null}  [x, y] ou null se singular
 */
function resolver2x2(A, b) {
  // TODO
}
`,
    examples: [
      { args: [[[2, 1], [1, 3]], [5, 10]], note: "x = 1, y = 3" },
      { args: [[[-0.866, 0.5], [0.5, 0.866]], [0, 981]], note: "trações com cabos a 30° e 60°" },
    ],
    hidden: [
      { args: [[[1, 2], [2, 4]], [3, 6]], note: "singular" },
      { args: [[[0, 1], [1, 0]], [7, -4]], note: "diagonal zero" },
      { args: [[[3, 0], [0, -2]], [9, 8]], note: "diagonal" },
      { args: [[[1e3, 2e3], [-5e2, 4e3]], [1e4, 2e3]], note: "coeficientes grandes" },
      { args: [[[1, 1], [1, -1]], [0, 0]], note: "solução trivial" },
    ],
    tolerance: 1e-6,
    hints: [
      `Calcule o determinante primeiro e trate o caso singular antes de dividir.`,
      `x = (b1·a22 − a12·b2)/det: troque a 1ª coluna de A por b.`,
      `y = (a11·b2 − b1·a21)/det: troque a 2ª coluna de A por b.`,
    ],
    reference: (A: number[][], b: number[]) => resolver2x2(A, b),
    solution: `function resolver2x2(A, b) {
  const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  if (Math.abs(det) < 1e-12) return null;
  const x = (b[0] * A[1][1] - A[0][1] * b[1]) / det;
  const y = (A[0][0] * b[1] - b[0] * A[1][0]) / det;
  return [x + 0, y + 0];
}
`,
  },
  {
    id: "estatica-momento-2d",
    subject: "estatica",
    topic: "momento",
    title: "Momento resultante de forças no plano",
    difficulty: 1,
    statement: `Várias forças atuam numa placa plana. Cada uma é dada por { p: [x, y], F: [Fx, Fy] }: ponto de aplicação em m e componentes em N.

Escreva **momento2D(O, forcas)** que retorna o momento resultante (um número, em N·m) em relação ao ponto O = [xO, yO].

- Convenção: **anti-horário positivo** (componente z de r × F).
- Para cada força, r = p − O e Mz = rx·Fy − ry·Fx.
- Lista vazia: retorne 0.`,
    functionName: "momento2D",
    starter: `/**
 * Momento resultante em relação a O (anti-horário +).
 * @param {number[]} O  [x, y] em m
 * @param {{p: number[], F: number[]}[]} forcas  ponto em m, força em N
 * @returns {number}  momento em N·m
 */
function momento2D(O, forcas) {
  // TODO
}
`,
    examples: [
      { args: [[0, 0], [{ p: [2, 1.5], F: [300, -400] }]], note: "exemplo resolvido: −1250 N·m" },
      { args: [[0, 0], [{ p: [3, 2], F: [-100, 50] }]], note: "+350 N·m" },
    ],
    hidden: [
      { args: [[0, 0], []], note: "sem forças" },
      { args: [[1, 1], [{ p: [3, 1], F: [10, 0] }]], note: "linha de ação passa por O" },
      { args: [[2, 0], [{ p: [0, 0], F: [0, 50] }, { p: [4, 0], F: [0, -50] }]], note: "binário: −200 N·m" },
      { args: [[-1, 2], [{ p: [0.5, -0.5], F: [20, 35] }, { p: [3, 4], F: [-15, 0] }, { p: [-1, 2], F: [99, 99] }]], note: "força aplicada em O" },
      { args: [[0, 0], [{ p: [1.5, 0], F: [0, -200] }]], note: "carga para baixo à direita" },
    ],
    tolerance: 1e-6,
    hints: [
      `Calcule r = p − O para cada força.`,
      `Some rx·Fy − ry·Fx de todas as forças.`,
      `Teste mental: força para baixo à direita de O dá momento negativo (horário).`,
    ],
    reference: (O: number[], forcas: ForcaPonto[]) => momento2D(O, forcas),
    solution: `function momento2D(O, forcas) {
  let M = 0;
  for (const f of forcas) {
    const rx = f.p[0] - O[0];
    const ry = f.p[1] - O[1];
    M += rx * f.F[1] - ry * f.F[0];
  }
  return M + 0;
}
`,
  },
  {
    id: "estatica-momento-3d",
    subject: "estatica",
    topic: "momento",
    title: "Momento vetorial r × F em 3D",
    difficulty: 2,
    statement: `Uma força F = [Fx, Fy, Fz] (N) atua no ponto A = [x, y, z] (m). Escreva **momento3D(O, A, F)** que retorna o momento em relação ao ponto O como **[Mx, My, Mz]** em N·m:

$$ \\mathbf M_O = \\mathbf r \\times \\mathbf F, \\quad \\mathbf r = A - O

$$ M_x = r_yF_z - r_zF_y \\qquad M_y = r_zF_x - r_xF_z \\qquad M_z = r_xF_y - r_yF_x

A ordem importa: r × F = −F × r.`,
    functionName: "momento3D",
    starter: `/**
 * Momento de F aplicada em A, em relação a O.
 * @param {number[]} O  [x, y, z] em m
 * @param {number[]} A  [x, y, z] em m
 * @param {number[]} F  [Fx, Fy, Fz] em N
 * @returns {number[]} [Mx, My, Mz] em N·m
 */
function momento3D(O, A, F) {
  // TODO
}
`,
    examples: [
      { args: [[0, 0, 0], [2, 0, 1], [100, -200, 300]], note: "exemplo resolvido: [200, −500, −400]" },
      { args: [[0, 0, 0], [1, 0, 0], [0, 10, 0]], note: "i × j = k" },
    ],
    hidden: [
      { args: [[1, 2, 3], [1, 2, 3], [5, 6, 7]], note: "força aplicada em O" },
      { args: [[0, 0, 0], [2, 4, 6], [1, 2, 3]], note: "r paralelo a F: momento nulo" },
      { args: [[1, -1, 2], [4, 3, -2], [-50, 80, 120]], note: "O fora da origem" },
      { args: [[0, 0, 0], [0, 0, 5], [0, -40, 0]], note: "força em −y no alto do eixo z" },
      { args: [[-2, 0, 0], [0.3, 0.4, 0], [0, 0, -100]], note: "chave de boca 3D" },
    ],
    tolerance: 1e-6,
    hints: [
      `Comece por r = A − O.`,
      `Aplique o determinante de i, j, k com a linha de r em cima da linha de F.`,
      `Confira: o resultado deve ser perpendicular a r (M·r = 0).`,
    ],
    reference: (O: number[], A: number[], F: number[]) => momento3D(O, A, F),
    solution: `function momento3D(O, A, F) {
  const r = [A[0] - O[0], A[1] - O[1], A[2] - O[2]];
  return [
    r[1] * F[2] - r[2] * F[1] + 0,
    r[2] * F[0] - r[0] * F[2] + 0,
    r[0] * F[1] - r[1] * F[0] + 0,
  ];
}
`,
  },
  {
    id: "estatica-reacoes-viga",
    subject: "estatica",
    topic: "equilibrio-corpo-rigido",
    title: "Reações de viga biapoiada",
    difficulty: 2,
    statement: `Uma viga de comprimento **L** (m) tem pino em A (x = 0) e rolete em B (x = L). Ela recebe:

- cargas pontuais { P, a }: P em N, **positiva para baixo**, aplicada em x = a (0 ≤ a ≤ L);
- uma carga uniformemente distribuída **w** (N/m, ≥ 0) ao longo de todo o vão.

Escreva **reacoesViga(L, cargas, w)** que retorna **{ RA, RB }**: as reações verticais em A e B, em N, **positivas para cima**. Não há cargas horizontais (Ax = 0).

Use ΣM_A = 0 para RB e ΣFy = 0 para RA.`,
    functionName: "reacoesViga",
    starter: `/**
 * Reações verticais de uma viga biapoiada.
 * @param {number} L  vão em m
 * @param {{P: number, a: number}[]} cargas  P em N (para baixo +), a em m
 * @param {number} w  carga distribuída uniforme em N/m
 * @returns {{RA: number, RB: number}}  em N, para cima +
 */
function reacoesViga(L, cargas, w) {
  // TODO
}
`,
    examples: [
      { args: [6, [{ P: 10000, a: 2 }, { P: 5000, a: 4.5 }], 0], note: "exemplo resolvido" },
      { args: [8, [], 3000], note: "só distribuída: wL/2 em cada apoio" },
    ],
    hidden: [
      { args: [5, [{ P: 20000, a: 0 }], 0], note: "carga sobre o apoio A" },
      { args: [5, [{ P: 20000, a: 5 }], 0], note: "carga sobre o apoio B" },
      { args: [4, [], 0], note: "viga descarregada" },
      { args: [10, [{ P: 12000, a: 3 }, { P: 8000, a: 7.5 }, { P: 4000, a: 9 }], 1500], note: "três cargas + distribuída" },
      { args: [3.6, [{ P: 2500, a: 1.2 }], 800], note: "valores quebrados" },
    ],
    tolerance: 1e-6,
    hints: [
      `Troque a carga distribuída por uma força w·L em x = L/2.`,
      `ΣM_A = 0: RB·L − Σ P·a − w·L·(L/2) = 0.`,
      `ΣFy = 0: RA = Σ P + w·L − RB.`,
    ],
    reference: (L: number, cargas: Carga[], w: number) => reacoesViga(L, cargas, w),
    solution: `function reacoesViga(L, cargas, w) {
  let soma = w * L;
  let mom = w * L * L / 2;
  for (const c of cargas) {
    soma += c.P;
    mom += c.P * c.a;
  }
  const RB = mom / L;
  return { RA: soma - RB + 0, RB: RB + 0 };
}
`,
  },
  {
    id: "estatica-momento-fletor-max",
    subject: "estatica",
    topic: "equilibrio-corpo-rigido",
    title: "Momento fletor máximo de viga biapoiada",
    difficulty: 3,
    statement: `Mesma viga do problema anterior: vão **L** (m), pino em A (x = 0), rolete em B (x = L), cargas pontuais { P, a } com P > 0 para baixo (N) e carga uniforme **w** ≥ 0 (N/m) em todo o vão.

O momento fletor numa seção x (positivo quando a viga fica côncava para cima) é:

$$ M(x) = R_A\\,x - \\dfrac{w\\,x^2}{2} - \\sum P\\,(x - a) \\quad (\\text{só cargas com } a < x)

Escreva **momentoFletorMax(L, cargas, w)** que retorna o **maior valor de M(x)** para x em [0, L], em N·m (um número). Com cargas para baixo, M ≥ 0; viga sem carga retorna 0.

Onde procurar o máximo:

- nos pontos de aplicação das cargas pontuais;
- onde o esforço cortante V(x) = RA − w·x − Σ P (a < x) muda de sinal dentro de um trecho, o que só acontece se w > 0.`,
    functionName: "momentoFletorMax",
    starter: `/**
 * Momento fletor máximo de uma viga biapoiada.
 * @param {number} L  vão em m
 * @param {{P: number, a: number}[]} cargas  P em N (para baixo +), a em m
 * @param {number} w  carga distribuída uniforme em N/m
 * @returns {number}  M máximo em N·m
 */
function momentoFletorMax(L, cargas, w) {
  // TODO
}
`,
    examples: [
      { args: [6, [{ P: 10000, a: 2 }, { P: 5000, a: 4.5 }], 0], note: "exemplo resolvido: ≈ 15 833 N·m" },
      { args: [8, [], 3000], note: "wL²/8 = 24 000 N·m" },
      { args: [4, [{ P: 1000, a: 2 }], 0], note: "PL/4 = 1000 N·m" },
    ],
    hidden: [
      { args: [5, [{ P: 20000, a: 0 }], 0], note: "carga sobre o apoio: M = 0" },
      { args: [6, [], 0], note: "viga descarregada" },
      { args: [10, [{ P: 5000, a: 3 }, { P: 5000, a: 7 }], 0], note: "patamar entre cargas simétricas" },
      { args: [10, [{ P: 2000, a: 8 }], 1000], note: "máximo entre cargas (cortante zero)" },
      { args: [10, [{ P: 12000, a: 3 }, { P: 8000, a: 7.5 }, { P: 4000, a: 9 }], 1500], note: "várias cargas + distribuída" },
      { args: [7, [{ P: 30000, a: 1 }], 500], note: "carga concentrada domina" },
    ],
    tolerance: 1e-6,
    hints: [
      `Calcule RA com ΣM_B = 0 (ou reaproveite reacoesViga) e escreva uma função M(x).`,
      `Sem carga distribuída o diagrama é linear por trechos: basta testar M nos pontos das cargas.`,
      `Com w > 0, em cada trecho entre cargas o cortante é V = RA − S − w·x, onde S é a soma das cargas já passadas. Teste também x = (RA − S)/w (limitado a [0, L]).`,
    ],
    reference: (L: number, cargas: Carga[], w: number) => momentoFletorMax(L, cargas, w),
    solution: `function momentoFletorMax(L, cargas, w) {
  let soma = w * L, mom = w * L * L / 2;
  for (const c of cargas) { soma += c.P; mom += c.P * c.a; }
  const RA = soma - mom / L;
  const M = (x) => {
    let m = RA * x - w * x * x / 2;
    for (const c of cargas) if (c.a < x) m -= c.P * (x - c.a);
    return m;
  };
  const clamp = (x) => Math.min(L, Math.max(0, x));
  const xs = [0, L, ...cargas.map((c) => c.a)];
  if (w > 0) {
    const ord = [...cargas].sort((p, q) => p.a - q.a);
    let S = 0;
    xs.push(clamp(RA / w));
    for (const c of ord) {
      S += c.P;
      xs.push(clamp((RA - S) / w));
    }
  }
  let best = 0;
  for (const x of xs) best = Math.max(best, M(x));
  return best;
}
`,
  },
  {
    id: "estatica-centroide-composto",
    subject: "estatica",
    topic: "centroide",
    title: "Centroide de uma figura composta",
    difficulty: 1,
    statement: `Uma figura plana foi dividida em partes simples. Cada parte é { A, x, y }: a **área** (cm², **negativa se a parte for um furo**) e as coordenadas do **centroide da parte** (cm), todas no mesmo par de eixos.

Escreva **centroideComposto(partes)**, que retorna o objeto:

$$ \\{\\ \\texttt{A},\\ \\texttt{x},\\ \\texttt{y}\\ \\}

- **A**: área total da figura, em cm².
- **x** e **y**: coordenadas do centroide da figura composta, em cm.
- Se a área total for ≤ 1e-12 (lista vazia, ou furo que cancela tudo), retorne **null**.

É o método da tabela: x = Σ(A_i·x_i) / ΣA_i e y = Σ(A_i·y_i) / ΣA_i.`,
    functionName: "centroideComposto",
    starter: `/**
 * Centroide de uma figura composta (método da tabela).
 * @param {{A: number, x: number, y: number}[]} partes  área (cm², negativa = furo) e centroide da parte (cm)
 * @returns {{A: number, x: number, y: number} | null}  área total e centroide, ou null se A <= 1e-12
 */
function centroideComposto(partes) {
  // TODO
}
`,
    examples: [
      { args: [[{ A: 20, x: 5, y: 1 }, { A: 16, x: 1, y: 6 }]], note: "exemplo resolvido: perfil em L, (3,22; 3,22) cm" },
      { args: [[{ A: 1200, x: 20, y: 15 }, { A: -Math.PI * 25, x: 30, y: 15 }]], note: "exemplo resolvido: placa com furo, x ≈ 19,30 cm" },
    ],
    hidden: [
      { args: [[]], note: "lista vazia" },
      { args: [[{ A: 10, x: 3, y: 2 }, { A: -10, x: 3, y: 2 }]], note: "o furo apaga a figura inteira" },
      { args: [[{ A: 24, x: 6, y: 1 }, { A: 16, x: 1, y: 6 }, { A: 16, x: 11, y: 6 }]], note: "perfil em U: y ≈ 3,86 cm" },
      { args: [[{ A: 5, x: -2, y: 3 }, { A: 5, x: 2, y: -3 }]], note: "coordenadas negativas: centroide na origem" },
      { args: [[{ A: 600, x: 15, y: 10 }, { A: -50.27, x: 10, y: 10 }, { A: -36, x: 22, y: 10 }]], note: "dois furos" },
      { args: [[{ A: 2400, x: 30, y: 20 }, { A: -353.43, x: 30, y: 33.63 }, { A: 600, x: 30, y: -6.67 }]], note: "retângulo, corte semicircular e triângulo" },
      { args: [[{ A: 7, x: 1.5, y: 2.5 }]], note: "uma parte só" },
    ],
    tolerance: 1e-9,
    hints: [
      `Cada parte contribui com A·x para Q_y e com A·y para Q_x (cuidado: Q_x usa y).`,
      `Furo é só uma parte com área negativa: a mesma conta serve. Não use valor absoluto.`,
      `Divida por A só no fim, depois de checar se a área total é positiva.`,
    ],
    reference: (partes: Parte[]) => centroideComposto(partes),
    solution: `function centroideComposto(partes) {
  let A = 0, Qx = 0, Qy = 0;
  for (const p of partes) {
    A += p.A;
    Qx += p.A * p.y;
    Qy += p.A * p.x;
  }
  if (A <= 1e-12) return null;
  return { A, x: Qy / A, y: Qx / A };
}
`,
  },
  {
    id: "estatica-centroide-faixas",
    subject: "estatica",
    topic: "centroide-integracao",
    title: "Centroide de uma forma irregular por faixas",
    difficulty: 2,
    statement: `A borda superior de uma chapa fina foi medida em pontos **xs[i]** (m, em ordem crescente) com ordenadas **ys[i]** (m); a borda inferior é o eixo x (y = 0). A chapa é cortada em **faixas** entre pontos consecutivos. Cada faixa é aproximada por um **retângulo de altura igual à média das duas ordenadas**; o centroide da faixa fica a meia largura e a meia altura.

Escreva **formaIrregular(xs, ys)**, que retorna o objeto:

$$ \\{\\ \\texttt{A},\\ \\texttt{x},\\ \\texttt{y}\\ \\}

- **A**: área da chapa, em m² (soma das faixas).
- **x** e **y**: centroide da chapa, em m, pela soma das faixas.
- Se a área for ≤ 1e-12 (inclui menos de 2 pontos), retorne **null**.

As faixas podem ter larguras diferentes.`,
    functionName: "formaIrregular",
    starter: `/**
 * Área e centroide de uma chapa irregular por faixas (altura média entre pontos consecutivos).
 * @param {number[]} xs  abscissas em m, crescentes
 * @param {number[]} ys  ordenadas em m (mesmo tamanho de xs)
 * @returns {{A: number, x: number, y: number} | null}
 */
function formaIrregular(xs, ys) {
  // TODO
}
`,
    examples: [
      { args: [[0, 1, 2, 3, 4, 5, 6], [0, 2, 3, 3.5, 3, 2, 0]], note: "A = 13,5 m²; x = 3 m; y ≈ 1,319 m" },
      { args: [[0, 1, 2, 3, 4, 5, 6], [0, 1.5, 2.598, 3, 2.598, 1.5, 0]], note: "ordenadas de 3·sen(πx/6): soma 11,196 (o exato seria 11,459)" },
    ],
    hidden: [
      { args: [[0, 5], [2, 2]], note: "retângulo: x = 2,5; y = 1" },
      { args: [[0, 1, 3, 4], [1, 2, 2, 1]], note: "faixas de larguras diferentes" },
      { args: [[0, 4], [0, 3]], note: "uma faixa só (triângulo aproximado por retângulo de altura média)" },
      { args: [[3], [5]], note: "um ponto só: nenhuma faixa" },
      { args: [[0, 1, 2], [0, 0, 0]], note: "ordenadas nulas" },
      { args: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [0, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100]], note: "y = x² com 10 faixas" },
      { args: [[1, 2, 4, 7], [3, 1, 4, 2]], note: "contorno qualquer, larguras diferentes" },
    ],
    tolerance: 1e-9,
    hints: [
      `Para cada faixa: dx = xs[i+1] − xs[i], altura média h = (ys[i] + ys[i+1])/2, área dA = h·dx.`,
      `O centroide da faixa está em x = (xs[i] + xs[i+1])/2 e y = h/2: acumule dA·x e dA·y.`,
      `A conta tem N − 1 faixas para N pontos. Só divida por A depois de checar se ele é positivo.`,
    ],
    reference: (xs: number[], ys: number[]) => formaIrregular(xs, ys),
    solution: `function formaIrregular(xs, ys) {
  let A = 0, Qx = 0, Qy = 0;
  for (let i = 0; i + 1 < xs.length; i++) {
    const dx = xs[i + 1] - xs[i];
    const h = (ys[i] + ys[i + 1]) / 2;
    const dA = h * dx;
    A += dA;
    Qy += dA * (xs[i] + xs[i + 1]) / 2;
    Qx += dA * h / 2;
  }
  if (A <= 1e-12) return null;
  return { A, x: Qy / A, y: Qx / A };
}
`,
  },
  {
    id: "estatica-inercia-composta",
    subject: "estatica",
    topic: "momento-inercia",
    title: "Momento de inércia de uma seção composta",
    difficulty: 2,
    statement: `Uma seção é formada por **retângulos de lados paralelos aos eixos**. Cada retângulo é { b, h, y, furo }: largura **b** (paralela ao eixo x), altura **h**, **y** = altura do **centro** do retângulo medida a partir de uma base comum (tudo em cm) e **furo** = true quando for um vazio (se omitido, é material).

Escreva **inerciaComposta(partes)**, que retorna o objeto:

$$ \\{\\ \\texttt{A},\\ \\texttt{yC},\\ \\texttt{Ix}\\ \\}

- **A**: área da seção, em cm² (os furos subtraem).
- **yC**: altura do centroide da seção a partir da base, em cm.
- **Ix**: momento de inércia, em cm⁴, em relação ao **eixo horizontal que passa pelo centroide** da seção.
- Se a área for ≤ 1e-12 (inclui lista vazia), retorne **null**.`,
    functionName: "inerciaComposta",
    starter: `/**
 * Centroide e momento de inércia (eixo horizontal centroidal) de uma seção de retângulos.
 * @param {{b: number, h: number, y: number, furo?: boolean}[]} partes  cm; y = altura do centro do retângulo
 * @returns {{A: number, yC: number, Ix: number} | null}
 */
function inerciaComposta(partes) {
  // TODO
}
`,
    examples: [
      { args: [[{ b: 2, h: 10, y: 5 }, { b: 12, h: 2, y: 11 }]], note: "seção T: yC = 8,27 cm; Ix ≈ 567,4 cm⁴" },
      { args: [[{ b: 10, h: 1, y: 0.5 }, { b: 1, h: 8, y: 5 }, { b: 10, h: 1, y: 9.5 }]], note: "perfil I (duas abas + alma): Ix ≈ 449,3 cm⁴" },
      { args: [[{ b: 10, h: 10, y: 5 }, { b: 4.5, h: 8, y: 5, furo: true }, { b: 4.5, h: 8, y: 5, furo: true }]], note: "o mesmo perfil I, como retângulo menos dois vazios: o mesmo Ix" },
    ],
    hidden: [
      { args: [[{ b: 4, h: 8, y: 4 }]], note: "retângulo: bh³/12" },
      { args: [[{ b: 12, h: 2, y: 1 }, { b: 2, h: 8, y: 6 }, { b: 2, h: 8, y: 6 }]], note: "perfil em U" },
      { args: [[{ b: 12, h: 20, y: 10 }, { b: 8, h: 16, y: 10, furo: true }]], note: "caixão: 12×20 menos 8×16" },
      { args: [[{ b: 20, h: 30, y: 15 }, { b: 6, h: 6, y: 22, furo: true }]], note: "vazio fora do centro" },
      { args: [[]], note: "lista vazia" },
      { args: [[{ b: 5, h: 5, y: 3 }, { b: 5, h: 5, y: 3, furo: true }]], note: "o vazio apaga tudo" },
      { args: [[{ b: 3, h: 1, y: 0.5 }, { b: 1, h: 6, y: 4 }, { b: 5, h: 1, y: 7.5 }]], note: "partes sem simetria vertical" },
    ],
    tolerance: 1e-9,
    hints: [
      `Ī de um retângulo em relação ao eixo horizontal pelo próprio centro: b·h³/12.`,
      `Steiner até a base: I_base = Σ(Ī + A·y²), com o sinal negativo nos furos (A e Ī do furo subtraem).`,
      `Da base para o eixo do centroide, Steiner ao contrário: Ix = I_base − A·yC².`,
    ],
    reference: (partes: Retangulo[]) => inerciaComposta(partes),
    solution: `function inerciaComposta(partes) {
  let A = 0, Q = 0, Ib = 0;
  for (const p of partes) {
    const s = p.furo ? -1 : 1;
    const a = s * p.b * p.h;
    A += a;
    Q += a * p.y;
    Ib += s * p.b * p.h ** 3 / 12 + a * p.y ** 2;
  }
  if (A <= 1e-12) return null;
  const yC = Q / A;
  return { A, yC, Ix: Ib - A * yC ** 2 };
}
`,
  },
  {
    id: "estatica-eixos-principais",
    subject: "estatica",
    topic: "produto-inercia",
    title: "Eixos principais de inércia",
    difficulty: 2,
    statement: `Dados os momentos de inércia **Ix** e **Iy** e o produto de inércia **Ixy** de uma área (mesma unidade, por exemplo cm⁴) em relação a eixos x, y que passam pelo centroide, escreva **eixosPrincipais(Ix, Iy, Ixy)**, que retorna o objeto:

$$ \\{\\ \\texttt{I1},\\ \\texttt{I2},\\ \\texttt{thetaDeg}\\ \\}

- **I1**: o momento de inércia máximo; **I2**: o mínimo (I1 ≥ I2).
- **thetaDeg**: ângulo, em graus, do **eixo de I1** em relação ao eixo x, positivo no sentido anti-horário, no intervalo (−90°, 90°].

Fórmulas (θ medido do eixo x para o eixo u):

$$ I_{1,2} = \\dfrac{I_x + I_y}{2} \\pm \\sqrt{\\left(\\dfrac{I_x - I_y}{2}\\right)^2 + I_{xy}^2}

$$ 2\\theta = \\operatorname{atan2}(-2\\,I_{xy},\\ I_x - I_y)

Nos testes, quando Ixy = 0 só aparece Ix ≥ Iy.`,
    functionName: "eixosPrincipais",
    starter: `/**
 * Momentos principais de inércia e a direção do eixo de maior I.
 * @param {number} Ix
 * @param {number} Iy
 * @param {number} Ixy  produto de inércia (com sinal)
 * @returns {{I1: number, I2: number, thetaDeg: number}}
 */
function eixosPrincipais(Ix, Iy, Ixy) {
  // TODO
}
`,
    examples: [
      { args: [80, 20, 30], note: "exemplo resolvido: 92,43; 7,57; θ = −22,5°" },
      { args: [314.22, 314.22, -177.78], note: "cantoneira de abas iguais: eixo de I máximo a 45°" },
    ],
    hidden: [
      { args: [20, 80, 30], note: "Ix < Iy: o quadrante importa" },
      { args: [100, 40, 0], note: "Ixy = 0: os eixos já são principais" },
      { args: [50, 50, 0], note: "círculo de Mohr degenerado (um ponto)" },
      { args: [60, 60, 25], note: "Ix = Iy com Ixy ≠ 0: eixo a −45°" },
      { args: [500, 100, -120], note: "Ixy negativo, Ix > Iy" },
      { args: [12.5, 7.5, 3], note: "valores pequenos" },
    ],
    tolerance: 1e-9,
    hints: [
      `O raio do círculo de Mohr é R = √[((Ix − Iy)/2)² + Ixy²] e o centro é (Ix + Iy)/2.`,
      `Cuidado com a precedência: ((Ix − Iy)/2)² não é o mesmo que (Ix − Iy)/2².`,
      `Use atan2 (dois argumentos): com atan(y/x) o quadrante se perde e Ix = Iy divide por zero. E não esqueça o 1/2: o ângulo da equação é 2θ.`,
    ],
    reference: (Ix: number, Iy: number, Ixy: number) => eixosPrincipais(Ix, Iy, Ixy),
    solution: `function eixosPrincipais(Ix, Iy, Ixy) {
  const media = (Ix + Iy) / 2;
  const R = Math.sqrt(((Ix - Iy) / 2) ** 2 + Ixy ** 2);
  const theta = 0.5 * Math.atan2(-2 * Ixy, Ix - Iy) * 180 / Math.PI;
  return { I1: media + R, I2: media - R, thetaDeg: theta + 0 };
}
`,
  },
];
