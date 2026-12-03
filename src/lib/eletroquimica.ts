// Eletroquímica: potenciais padrão de redução, E° da pilha, ΔG°, K, Nernst, Faraday e série de atividade.
// Puro, sem dependências: usado pelas simulações e pelo `npm test` (que confere o gabarito da lista do professor).

export const F = 96500; // C/mol de e⁻: valor usado nas aulas e na lista (o valor tabelado é 96 485)
export const R = 8.314; // J/(mol·K)
export const T0 = 298.15; // K

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** Menor múltiplo comum: nº de elétrons da equação balanceada quando as semirreações trocam a e b elétrons. */
export const mmc = (a: number, b: number) => (a * b) / gcd(a, b);

export interface Metal {
  id: string;
  metal: string; // "Zn"
  ion: string; // "Zn²⁺"
  n: number; // elétrons da semirreação M^n+ + n e⁻ → M
  E: number; // E°red a 25 °C, em V
  M: number; // massa molar, g/mol
}

// E° da tabela da aula (Brown) para Al, Zn, Fe, Ni, Cu, Ag; Mg, Sn e Au dos exercícios da aula; Cr e Pb de tabelas usuais.
// Tabelas diferem na 2ª casa (Ni: −0,25 ou −0,28; Pb: −0,13 ou −0,126; Ag: 0,80 ou 0,799): na prova, use a da prova.
export const metais: Metal[] = [
  { id: "Mg", metal: "Mg", ion: "Mg²⁺", n: 2, E: -2.37, M: 24.305 },
  { id: "Al", metal: "Al", ion: "Al³⁺", n: 3, E: -1.66, M: 26.982 },
  { id: "Zn", metal: "Zn", ion: "Zn²⁺", n: 2, E: -0.76, M: 65.38 },
  { id: "Cr", metal: "Cr", ion: "Cr³⁺", n: 3, E: -0.74, M: 51.996 },
  { id: "Fe", metal: "Fe", ion: "Fe²⁺", n: 2, E: -0.44, M: 55.845 },
  { id: "Ni", metal: "Ni", ion: "Ni²⁺", n: 2, E: -0.28, M: 58.693 },
  { id: "Sn", metal: "Sn", ion: "Sn²⁺", n: 2, E: -0.14, M: 118.71 },
  { id: "Pb", metal: "Pb", ion: "Pb²⁺", n: 2, E: -0.13, M: 207.2 },
  { id: "Cu", metal: "Cu", ion: "Cu²⁺", n: 2, E: 0.34, M: 63.546 },
  { id: "Ag", metal: "Ag", ion: "Ag⁺", n: 1, E: 0.8, M: 107.868 },
  { id: "Au", metal: "Au", ion: "Au³⁺", n: 3, E: 1.5, M: 196.967 },
];

/** E°pilha = E°cátodo − E°ânodo (ambos de redução). Nunca se multiplica E° pelos coeficientes: é intensivo. */
export const Ecel = (Ecat: number, Ean: number) => Ecat - Ean;

/** ΔG° = −n F E°, em J por mol de reação (como balanceada, com n elétrons). */
export const dG = (n: number, E: number) => -n * F * E;

/** log₁₀ K = n F E° / (R T ln 10); a 25 °C, ≈ n E° / 0,0592. */
export const logK = (n: number, E0: number, T = T0) => (n * F * E0) / (R * T * Math.LN10);

/** Nernst: E = E° − (RT/nF) ln Q (a 25 °C, RT/F = 0,0257 V). */
export const nernst = (E0: number, n: number, Q: number, T = T0) => E0 - ((R * T) / (n * F)) * Math.log(Q);

/** Massa depositada (g) por corrente I (A) durante t (s): m = M I t / (n F). */
export const massaFaraday = (M: number, I: number, t: number, n: number) => (M * I * t) / (n * F);

/** Pilha de dois metais: ânodo (oxida) e cátodo (reduz), com a estequiometria da equação balanceada. */
export function pilha(an: Metal, ct: Metal) {
  const n = mmc(an.n, ct.n);
  const nuAn = n / an.n; // mol do metal do ânodo oxidado
  const nuCt = n / ct.n; // mol do íon do cátodo reduzido
  const E0 = Ecel(ct.E, an.E);
  return { n, nuAn, nuCt, E0, dG0: dG(n, E0), logK: logK(n, E0) };
}

/** Q da pilha de metais (sólidos fora de Q): [ion do ânodo]^νan / [ion do cátodo]^νct. */
export const quocientePilha = (nuAn: number, nuCt: number, cAn: number, cCt: number) => Math.pow(cAn, nuAn) / Math.pow(cCt, nuCt);

const coef = (c: number) => (c === 1 ? "" : `${c} `);
/** Equação global da pilha de metais, na menor proporção: "2 Al + 3 Cu²⁺ → 2 Al³⁺ + 3 Cu". */
export function equacaoPilha(an: Metal, ct: Metal): string {
  const { nuAn, nuCt } = pilha(an, ct);
  return `${coef(nuAn)}${an.metal} + ${coef(nuCt)}${ct.ion} → ${coef(nuAn)}${an.ion} + ${coef(nuCt)}${ct.metal}`;
}

// ---------- série de atividade (ordem e zonas da tabela da aula: do mais ao menos redutor) ----------

export interface ItemSerie {
  id: string;
  simbolo: string;
  ion: string; // íon em solução
  n: number; // e⁻ por íon (para o H, por H₂)
  zona: 0 | 1 | 2 | 3 | 4;
}

export const ZONAS = [
  "reagem com água fria e liberam H₂",
  "reagem com vapor de água e liberam H₂",
  "reagem com ácidos e liberam H₂",
  "hidrogênio: a referência da série",
  "não reagem com água nem com ácidos",
] as const;

export const serie: ItemSerie[] = [
  { id: "Li", simbolo: "Li", ion: "Li⁺", n: 1, zona: 0 },
  { id: "K", simbolo: "K", ion: "K⁺", n: 1, zona: 0 },
  { id: "Ba", simbolo: "Ba", ion: "Ba²⁺", n: 2, zona: 0 },
  { id: "Ca", simbolo: "Ca", ion: "Ca²⁺", n: 2, zona: 0 },
  { id: "Na", simbolo: "Na", ion: "Na⁺", n: 1, zona: 0 },
  { id: "Mg", simbolo: "Mg", ion: "Mg²⁺", n: 2, zona: 1 },
  { id: "Al", simbolo: "Al", ion: "Al³⁺", n: 3, zona: 1 },
  { id: "Zn", simbolo: "Zn", ion: "Zn²⁺", n: 2, zona: 1 },
  { id: "Cr", simbolo: "Cr", ion: "Cr³⁺", n: 3, zona: 1 },
  { id: "Fe", simbolo: "Fe", ion: "Fe²⁺", n: 2, zona: 1 },
  { id: "Cd", simbolo: "Cd", ion: "Cd²⁺", n: 2, zona: 1 },
  { id: "Co", simbolo: "Co", ion: "Co²⁺", n: 2, zona: 2 },
  { id: "Ni", simbolo: "Ni", ion: "Ni²⁺", n: 2, zona: 2 },
  { id: "Sn", simbolo: "Sn", ion: "Sn²⁺", n: 2, zona: 2 },
  { id: "Pb", simbolo: "Pb", ion: "Pb²⁺", n: 2, zona: 2 },
  { id: "H2", simbolo: "H₂", ion: "H⁺", n: 2, zona: 3 },
  { id: "Cu", simbolo: "Cu", ion: "Cu²⁺", n: 2, zona: 4 },
  { id: "Ag", simbolo: "Ag", ion: "Ag⁺", n: 1, zona: 4 },
  { id: "Hg", simbolo: "Hg", ion: "Hg²⁺", n: 2, zona: 4 },
  { id: "Pt", simbolo: "Pt", ion: "Pt²⁺", n: 2, zona: 4 },
  { id: "Au", simbolo: "Au", ion: "Au³⁺", n: 3, zona: 4 },
];

export const itemSerie = (id: string) => serie.find((s) => s.id === id)!;

/**
 * Metal sólido `a` em contato com o íon de `b` em solução (ou com ácido, se `b` for o H₂).
 * Ocorre se `a` está ACIMA de `b` na série (é mais redutor). Equação na menor proporção.
 */
export function deslocamento(a: ItemSerie, b: ItemSerie): { ocorre: boolean; equacao: string; eletrons: number } {
  const ocorre = serie.indexOf(a) < serie.indexOf(b);
  const acido = b.id === "H2";
  const L = mmc(a.n, b.n); // e⁻ da equação balanceada (para o H: 2 H⁺ + 2 e⁻ → H₂)
  const ka = L / a.n;
  const kb = L / b.n;
  const eq = acido
    ? `${coef(ka)}${a.simbolo} + ${coef(2 * kb)}H⁺ → ${coef(ka)}${a.ion} + ${coef(kb)}H₂`
    : `${coef(ka)}${a.simbolo} + ${coef(kb)}${b.ion} → ${coef(ka)}${a.ion} + ${coef(kb)}${b.simbolo}`;
  return { ocorre, equacao: eq, eletrons: L };
}
