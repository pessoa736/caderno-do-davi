// Equilíbrio ácido-base: [H⁺] (ou [OH⁻]) exata de ácidos e bases fortes e fracos, com a água incluída.
// Puro, sem dependências: usado pela simulação de pH e pelo `npm test`.

export const Kw = 1.0e-14; // a 25 °C

/**
 * Concentração de equilíbrio do íon que a espécie libera (x = [H⁺] para um ácido, [OH⁻] para uma base).
 * Balanço de carga para o ácido HA (de concentração c, constante K): [H⁺] = [A⁻] + [OH⁻], isto é,
 *   x = c·K / (K + x) + Kw / x.
 * K = Infinity descreve o ácido (ou base) forte. A função é crescente em x, então a bisseção (em log) acha a raiz.
 * Sem aproximações: vale também para soluções muito diluídas.
 */
export function ionExato(c: number, K: number): number {
  const g = (x: number) => x - (Number.isFinite(K) ? (c * K) / (K + x) : c) - Kw / x;
  let lo = Math.log(1e-16);
  let hi = Math.log(Math.max(1, 10 * c));
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (g(Math.exp(mid)) < 0) lo = mid;
    else hi = mid;
  }
  return Math.exp((lo + hi) / 2);
}

/** Aproximação x = √(K·C₀), válida se x < 5 % de C₀ (e se a água for desprezível). */
export const ionAprox = (c: number, K: number) => Math.sqrt(K * c);

/** Fração (0–1) das moléculas ionizadas: [A⁻]/c = (x − Kw/x)/c. Para forte, 1. */
export function fracIonizada(c: number, K: number): number {
  if (!Number.isFinite(K)) return 1;
  const x = ionExato(c, K);
  return (x - Kw / x) / c;
}

export interface Resultado {
  pH: number;
  pOH: number;
  H: number; // [H⁺]
  OH: number; // [OH⁻]
}

/** pH e pOH de um ácido (tipo "acido") ou de uma base (tipo "base"), de concentração c e constante K (Infinity = forte). */
export function solucao(tipo: "acido" | "base", c: number, K: number): Resultado {
  const x = ionExato(c, K);
  const outro = Kw / x;
  const H = tipo === "acido" ? x : outro;
  const OH = tipo === "acido" ? outro : x;
  return { pH: -Math.log10(H), pOH: -Math.log10(OH), H, OH };
}
