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

// ---------- Recorrência aₙ₊₁ = g(aₙ): diagrama de teia ----------

export interface Recorrencia {
  id: string;
  nome: string;
  g: (a: number, r: number) => number; // r: parâmetro (só a logística usa)
  a1: number;
  janela: [number, number]; // mesma janela para a e para g(a)
  L: (r: number) => number | null; // ponto fixo para onde converge, ou null se não converge
}

/** Ponto fixo atrator da logística: 1 − 1/r, para 1 < r < 3. Fora disso: r ≤ 1 vai a 0; r ≥ 3 oscila. */
const logisticaL = (r: number) => (r <= 1 ? 0 : r < 3 ? 1 - 1 / r : null);

export const recorrencias: Recorrencia[] = [
  { id: "raiz", nome: "√(2 + aₙ)", g: (a) => Math.sqrt(2 + a), a1: 0, janela: [0, 2.6], L: () => 2 },
  { id: "frac", nome: "2 + 1/aₙ", g: (a) => 2 + 1 / a, a1: 2, janela: [1.8, 2.7], L: () => 1 + Math.SQRT2 },
  { id: "cos", nome: "cos aₙ", g: (a) => Math.cos(a), a1: 1, janela: [0, 1.1], L: () => 0.7390851332151607 },
  { id: "log", nome: "r·aₙ(1 − aₙ)", g: (a, r) => r * a * (1 - a), a1: 0.2, janela: [0, 1], L: logisticaL },
];

/** a[0] = a₁, a[k] = g(a[k−1]). */
export function iterar(rc: Recorrencia, r: number, n: number, a1 = rc.a1): number[] {
  const a = [a1];
  for (let k = 1; k < n; k++) a.push(rc.g(a[k - 1], r));
  return a;
}

// ---------- Teste da integral para Σ 1/nᵖ ----------

/** ∫ₐᵇ x⁻ᵖ dx (a, b > 0). */
export function integralP(p: number, a: number, b: number): number {
  return Math.abs(p - 1) < 1e-12 ? Math.log(b / a) : (b ** (1 - p) - a ** (1 - p)) / (1 - p);
}

/** Σₙ₌₁ᴺ 1/nᵖ. */
export function somaP(p: number, N: number): number {
  let s = 0;
  for (let n = N; n >= 1; n--) s += n ** -p; // de trás para frente: menos erro de arredondamento
  return s;
}

// ---------- Séries de potências em torno de 0 ----------

export interface SeriePotencia {
  id: string;
  nome: string;
  termo: (n: number, x: number) => number; // n começa em n0
  n0: number;
  R: number; // raio
  esq: boolean; // converge em x = −R?
  dir: boolean; // converge em x = R?
  soma: ((x: number) => number) | null; // fórmula fechada, quando há
}

export const seriesPotencia: SeriePotencia[] = [
  { id: "geo", nome: "Σ xⁿ", termo: (n, x) => x ** n, n0: 0, R: 1, esq: false, dir: false, soma: (x) => 1 / (1 - x) },
  { id: "log", nome: "Σ xⁿ/n", termo: (n, x) => x ** n / n, n0: 1, R: 1, esq: true, dir: false, soma: (x) => -Math.log(1 - x) },
  { id: "log2", nome: "Σ xⁿ/(n·2ⁿ)", termo: (n, x) => (x / 2) ** n / n, n0: 1, R: 2, esq: true, dir: false, soma: (x) => -Math.log(1 - x / 2) },
  { id: "quad", nome: "Σ xⁿ/n²", termo: (n, x) => x ** n / n ** 2, n0: 1, R: 1, esq: true, dir: true, soma: null },
];

/** s[k] = soma dos k primeiros termos (a partir de n0); s[0] = 0. */
export function somasPotencia(sp: SeriePotencia, x: number, n: number): number[] {
  const s = [0];
  for (let k = 0; k < n; k++) s.push(s[k] + sp.termo(sp.n0 + k, x));
  return s;
}

export function convergeEm(sp: SeriePotencia, x: number): boolean {
  const a = Math.abs(x);
  if (Math.abs(a - sp.R) < 1e-9) return x < 0 ? sp.esq : sp.dir;
  return a < sp.R;
}

// ---------- Linearização e forma quadrática ----------

/** Plano tangente de c em (a, b), avaliado em (x, y). */
export function linear(c: Campo, a: number, b: number, x: number, y: number): number {
  return c.f(a, b) + c.fx(a, b) * (x - a) + c.fy(a, b) * (y - b);
}

export type TipoCritico = "mínimo" | "máximo" | "sela" | "inconclusivo";

/** f = ax² + bxy + cy² na origem: f_xx = 2a, f_yy = 2c, f_xy = b, e D = 4ac − b². */
export function classifica(a: number, b: number, c: number): { D: number; tipo: TipoCritico } {
  const D = 4 * a * c - b * b;
  const tipo: TipoCritico = Math.abs(D) < 1e-9 ? "inconclusivo" : D < 0 ? "sela" : a > 0 ? "mínimo" : "máximo";
  return { D, tipo };
}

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
