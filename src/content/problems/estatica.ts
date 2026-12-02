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

$$ { Fr, thetaDeg }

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

$$ { vetor: [Fx, Fy, Fz], angulos: [α, β, γ] }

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

$$ a11·x + a12·y = b1

$$ a21·x + a22·y = b2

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

$$ M_O = r × F,   r = A − O

$$ Mx = ry·Fz − rz·Fy    My = rz·Fx − rx·Fz    Mz = rx·Fy − ry·Fx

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

$$ M(x) = RA·x − w·x²/2 − Σ P·(x − a)   (só cargas com a < x)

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
];
