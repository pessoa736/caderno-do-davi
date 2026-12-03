// Sólidos e líquidos: células unitárias cúbicas (átomos por célula, coordenação, aresta, empacotamento, densidade)
// e a equação de Clausius-Clapeyron. Puro, sem dependências: usado pelas simulações e pelo `npm test`.

export const NA = 6.022e23; // mol⁻¹
export const R = 8.314; // J/(mol·K)

export type Rede = "sc" | "bcc" | "fcc";

export const REDES: Record<Rede, { nome: string; sigla: string; Z: number; coord: number; contato: string }> = {
  sc: { nome: "cúbica simples", sigla: "CS", Z: 1, coord: 6, contato: "os átomos se tocam na aresta: a = 2r" },
  bcc: { nome: "cúbica de corpo centrado", sigla: "CCC", Z: 2, coord: 8, contato: "os átomos se tocam na diagonal do cubo: a√3 = 4r" },
  fcc: { nome: "cúbica de face centrada", sigla: "CFC", Z: 4, coord: 12, contato: "os átomos se tocam na diagonal da face: a√2 = 4r" },
};

/** Aresta da célula (mesma unidade de r). */
export function aresta(rede: Rede, r: number): number {
  if (rede === "sc") return 2 * r;
  if (rede === "bcc") return (4 * r) / Math.sqrt(3);
  return 2 * Math.SQRT2 * r;
}

/** Raio a partir da aresta (inverso de `aresta`). */
export const raio = (rede: Rede, a: number) => a / aresta(rede, 1); // aresta é proporcional a r

/** Fração do volume da célula ocupada pelas esferas: Z · (4/3)πr³ / a³ (independe de r). */
export function empacotamento(rede: Rede): number {
  const r = 1;
  const a = aresta(rede, r);
  return (REDES[rede].Z * (4 / 3) * Math.PI * r ** 3) / a ** 3;
}

/** Densidade (g/cm³) a partir do raio em pm e da massa molar em g/mol: ρ = Z·M / (N_A · a³). */
export function densidade(rede: Rede, rPm: number, M: number): number {
  const aCm = aresta(rede, rPm) * 1e-10; // 1 pm = 1e-10 cm
  return (REDES[rede].Z * M) / (NA * aCm ** 3);
}

export interface Metal {
  id: string;
  rede: Rede;
  a: number; // aresta medida da célula, pm (a 20–25 °C)
  M: number; // g/mol
  rho: number; // densidade tabelada, g/cm³
}

// Arestas de célula e densidades tabeladas (temperatura ambiente). O Po é o único elemento com rede cúbica simples.
export const metaisCristal: Metal[] = [
  { id: "Po", rede: "sc", a: 335.2, M: 208.98, rho: 9.2 },
  { id: "Na", rede: "bcc", a: 429.06, M: 22.99, rho: 0.968 },
  { id: "Fe", rede: "bcc", a: 286.65, M: 55.845, rho: 7.874 },
  { id: "W", rede: "bcc", a: 316.52, M: 183.84, rho: 19.25 },
  { id: "Al", rede: "fcc", a: 404.95, M: 26.982, rho: 2.7 },
  { id: "Ni", rede: "fcc", a: 352.4, M: 58.693, rho: 8.91 },
  { id: "Cu", rede: "fcc", a: 361.49, M: 63.546, rho: 8.96 },
  { id: "Ag", rede: "fcc", a: 408.53, M: 107.868, rho: 10.49 },
  { id: "Au", rede: "fcc", a: 407.82, M: 196.967, rho: 19.3 },
  { id: "Pb", rede: "fcc", a: 495.08, M: 207.2, rho: 11.34 },
];

/** Densidade a partir da aresta medida (pm): é o que a cristalografia de raios X permite calcular. */
export const densidadeDeAresta = (rede: Rede, aPm: number, M: number) => (REDES[rede].Z * M) / (NA * (aPm * 1e-10) ** 3);

// ---------- Clausius-Clapeyron ----------

/** ln(P₂/P₁) = −(ΔHvap/R)(1/T₂ − 1/T₁): temperatura (K) em que a pressão de vapor vale P₂, dado (P₁, T₁). */
export function tEbulicao(P2: number, P1: number, T1: number, dHvap: number): number {
  return 1 / (1 / T1 - (R * Math.log(P2 / P1)) / dHvap);
}

/** Pressão de vapor (mesma unidade de P₁) na temperatura T₂ (K). */
export const pVapor = (T2: number, P1: number, T1: number, dHvap: number) => P1 * Math.exp((-dHvap / R) * (1 / T2 - 1 / T1));

/** ΔHvap (J/mol) a partir de dois pontos (P₁, T₁) e (P₂, T₂). */
export const dHvapDe = (P1: number, T1: number, P2: number, T2: number) => (-R * Math.log(P2 / P1)) / (1 / T2 - 1 / T1);

export interface Liquido {
  id: string;
  nome: string;
  Teb: number; // ponto de ebulição normal (101,325 kPa), K
  dH: number; // ΔHvap perto do ponto de ebulição, J/mol
}

export const liquidos: Liquido[] = [
  { id: "agua", nome: "água", Teb: 373.15, dH: 40700 },
  { id: "etanol", nome: "etanol", Teb: 351.55, dH: 38600 },
];
