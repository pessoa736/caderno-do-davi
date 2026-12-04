// Contas das simulações de Cálculo II. Funções puras, sem React: o npm test confere os valores conhecidos.

// ---------- Sequências e a faixa ε ----------

export interface Sequencia {
  id: string;
  nome: string;
  a: (n: number) => number;
  L: number; // limite
}

export const sequencias: Sequencia[] = [
  { id: "inv", nome: "1/n", a: (n) => 1 / n, L: 0 },
  { id: "alt", nome: "(−1)ⁿ/n", a: (n) => (-1) ** n / n, L: 0 },
  { id: "razao", nome: "n/(n + 1)", a: (n) => n / (n + 1), L: 1 },
  { id: "e", nome: "(1 + 1/n)ⁿ", a: (n) => (1 + 1 / n) ** n, L: Math.E },
];

/**
 * Menor N tal que |aₙ − L| < ε para todo n > N. Devolve null se ainda há termo fora da faixa em nMax.
 * shortcut: só olha até nMax; vale para as sequências desta lista, em que |aₙ − L| só diminui. Outra sequência pede prova à mão.
 */
export function nParaEps(s: Sequencia, eps: number, nMax = 100_000): number | null {
  for (let n = nMax; n >= 1; n--) if (Math.abs(s.a(n) - s.L) >= eps) return n === nMax ? null : n;
  return 0;
}

// ---------- Somas parciais ----------

export interface Serie {
  id: string;
  nome: string;
  termo: (n: number) => number; // n começa em 1
  soma: number | null; // null = diverge
}

export const series: Serie[] = [
  { id: "harm", nome: "Σ 1/n", termo: (n) => 1 / n, soma: null },
  { id: "raiz", nome: "Σ 1/√n", termo: (n) => 1 / Math.sqrt(n), soma: null },
  { id: "quad", nome: "Σ 1/n²", termo: (n) => 1 / n ** 2, soma: Math.PI ** 2 / 6 },
  { id: "alt", nome: "Σ (−1)ⁿ⁺¹/n", termo: (n) => (-1) ** (n + 1) / n, soma: Math.LN2 },
  { id: "geo", nome: "Σ 1/2ⁿ", termo: (n) => 0.5 ** n, soma: 1 },
];

/** s[k] = soma dos k primeiros termos; s[0] = 0. */
export function somasParciais(termo: (n: number) => number, n: number): number[] {
  const s = [0];
  for (let k = 1; k <= n; k++) s.push(s[k - 1] + termo(k));
  return s;
}

// ---------- Polinômio de Taylor em torno de 0 ----------

export interface FuncaoTaylor {
  id: string;
  nome: string;
  f: (x: number) => number;
  coef: (k: number) => number; // coeficiente de xᵏ na série de Maclaurin
  raio: number;
}

const fat = (k: number) => {
  let r = 1;
  for (let i = 2; i <= k; i++) r *= i;
  return r;
};

export const funcoesTaylor: FuncaoTaylor[] = [
  { id: "sen", nome: "sen x", f: Math.sin, coef: (k) => (k % 2 ? (-1) ** ((k - 1) / 2) / fat(k) : 0), raio: Infinity },
  { id: "exp", nome: "eˣ", f: Math.exp, coef: (k) => 1 / fat(k), raio: Infinity },
  { id: "inv", nome: "1/(1 + x²)", f: (x) => 1 / (1 + x * x), coef: (k) => (k % 2 ? 0 : (-1) ** (k / 2)), raio: 1 },
  { id: "ln", nome: "ln(1 + x)", f: (x) => (x > -1 ? Math.log1p(x) : NaN), coef: (k) => (k ? (-1) ** (k + 1) / k : 0), raio: 1 },
];

export function taylor(F: FuncaoTaylor, grau: number, x: number): number {
  let s = 0;
  for (let k = grau; k >= 0; k--) s = s * x + F.coef(k); // Horner
  return s;
}

// ---------- Campos escalares f(x, y) com derivadas exatas ----------

export interface Campo {
  id: string;
  nome: string;
  f: (x: number, y: number) => number;
  fx: (x: number, y: number) => number;
  fy: (x: number, y: number) => number;
}

export const campos: Campo[] = [
  { id: "sela", nome: "x² − y²", f: (x, y) => x * x - y * y, fx: (x) => 2 * x, fy: (_, y) => -2 * y },
  { id: "parab", nome: "x² + y²", f: (x, y) => x * x + y * y, fx: (x) => 2 * x, fy: (_, y) => 2 * y },
  { id: "ondas", nome: "sen x · cos y", f: (x, y) => Math.sin(x) * Math.cos(y), fx: (x, y) => Math.cos(x) * Math.cos(y), fy: (x, y) => -Math.sin(x) * Math.sin(y) },
  { id: "prod", nome: "xy", f: (x, y) => x * y, fx: (_, y) => y, fy: (x) => x },
];

/** Problemas de Lagrange na circunferência x² + y² = r². */
export const lagranges: (Campo & { r: number })[] = [
  { id: "lin", nome: "x + 2y em x² + y² = 5", f: (x, y) => x + 2 * y, fx: () => 1, fy: () => 2, r: Math.sqrt(5) },
  { id: "prod", nome: "xy em x² + y² = 8", f: (x, y) => x * y, fx: (_, y) => y, fy: (x) => x, r: Math.sqrt(8) },
];

// ---------- SVG ----------

/** Caminho SVG de uma lista de pontos; pula os não finitos, começando um trecho novo depois deles. */
export function caminho(pts: [number, number][]): string {
  let d = "";
  let novo = true;
  for (const [x, y] of pts) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      novo = true;
      continue;
    }
    d += `${novo ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    novo = false;
  }
  return d;
}
