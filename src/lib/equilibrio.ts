// Motor de equilíbrio químico: Q, K, extensão da reação e efeito da temperatura.
// Puro, sem dependências: roda no navegador (simulação de perturbação) e no node (npm test).

export const R_ATM = 0.082057; // L·atm/(mol·K)
export const R_J = 8.314; // J/(mol·K)

export interface Especie {
  f: string; // fórmula para exibir (Unicode)
  nu: number; // coeficiente estequiométrico: < 0 reagente, > 0 produto
  fase: "g" | "aq" | "s" | "l";
}

/** Sólido e líquido puro têm atividade 1: não entram em Q nem em K. */
export const entra = (e: Especie) => e.fase === "g" || e.fase === "aq";

/** Δn dos gases: Σ(coef. dos produtos gasosos) − Σ(coef. dos reagentes gasosos). */
export function dnGas(esp: Especie[]): number {
  return esp.filter((e) => e.fase === "g").reduce((s, e) => s + e.nu, 0);
}

/** Kp = Kc (RT)^Δn, com R = 0,082057 L·atm/(mol·K), pressões em atm e concentrações em mol/L. */
export const kcParaKp = (kc: number, T: number, dn: number) => kc * Math.pow(R_ATM * T, dn);
export const kpParaKc = (kp: number, T: number, dn: number) => kp / Math.pow(R_ATM * T, dn);

/** van 't Hoff com ΔH constante (J/mol, da reação como escrita): K em T2 a partir de K em T1. Vale para Kp (ou K termodinâmico). */
export const vantHoff = (K1: number, T1: number, T2: number, dH: number) => K1 * Math.exp((-dH / R_J) * (1 / T2 - 1 / T1));

/** Kc na temperatura T, dado Kc de referência em Tref e ΔH. Passa por Kp, que é o que obedece a van 't Hoff. */
export function kcEmT(esp: Especie[], kcRef: number, Tref: number, T: number, dH: number): number {
  const dn = dnGas(esp);
  return kpParaKc(vantHoff(kcParaKp(kcRef, Tref, dn), Tref, T, dH), T, dn);
}

/** ln Q com as concentrações de `conc` (mesma ordem de `esp`). −∞ se um produto é 0, +∞ se um reagente é 0, NaN se ambos. */
export function lnQ(esp: Especie[], conc: number[]): number {
  let s = 0;
  let inf = 0; // +1 = tende a +∞, −1 = tende a −∞
  let mix = false;
  esp.forEach((e, i) => {
    if (!entra(e)) return;
    if (conc[i] <= 0) {
      const dir = e.nu > 0 ? -1 : 1;
      if (inf !== 0 && inf !== dir) mix = true;
      inf = dir;
    } else s += e.nu * Math.log(conc[i]);
  });
  if (mix) return NaN;
  return inf === 0 ? s : inf * Infinity;
}

/** Quociente de reação Q = Π cᵢ^νᵢ (só espécies gasosas ou em solução). Pressões parciais no lugar de c dão Qp. */
export const quociente = (esp: Especie[], conc: number[]) => Math.exp(lnQ(esp, conc));

/** Sentido em que a reação evolui. Compara Q com K com tolerância relativa. */
export function sentido(Q: number, K: number, tol = 1e-6): "direita" | "esquerda" | "equilibrio" {
  if (Math.abs(Q - K) <= tol * K) return "equilibrio";
  return Q < K ? "direita" : "esquerda";
}

/**
 * Extensão ξ (mol) para a qual Q = K, partindo de n0 (mol) em volume V (L): nᵢ = n0ᵢ + νᵢ·ξ.
 * Q cresce com ξ (d ln Q / dξ = Σ νᵢ²/nᵢ > 0), então a raiz é única e a bisseção a acha.
 * ξ > 0: a reação vai para a direita; ξ < 0: para a esquerda. Use n0 = Infinity para sólido em excesso.
 */
export function extensaoEquilibrio(esp: Especie[], n0: number[], V: number, K: number): number {
  const lnK = Math.log(K);
  const nEm = (xi: number) => esp.map((e, i) => n0[i] + e.nu * xi);
  const f = (xi: number) => lnQ(esp, nEm(xi).map((n) => n / V)) - lnK;
  let lo = -Infinity; // ξ mínimo: algum produto chega a 0
  let hi = Infinity; // ξ máximo: algum reagente chega a 0
  esp.forEach((e, i) => {
    if (e.nu > 0) lo = Math.max(lo, -n0[i] / e.nu);
    if (e.nu < 0) hi = Math.min(hi, n0[i] / -e.nu);
  });
  // lado sem limite (só sólido em excesso): abre o intervalo até a função trocar de sinal
  const esc = Math.max(1, ...n0.filter(Number.isFinite));
  if (!Number.isFinite(hi)) {
    const base = Number.isFinite(lo) ? lo : 0;
    let passo = esc;
    for (hi = base + passo; f(hi) < 0; hi = base + passo) passo *= 2;
  }
  if (!Number.isFinite(lo)) {
    let passo = esc;
    for (lo = hi - passo; f(lo) > 0; lo = hi - passo) passo *= 2;
  }
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
