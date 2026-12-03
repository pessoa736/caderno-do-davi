// Balanceamento redox pelo método das semirreações (meio ácido e básico), passo a passo.
// Espécies em texto simples: "MnO4^-", "Cr2O7^2-", "Fe^3+", "Cr(OH)3", "H^+", "e^-".
// Puro (só importa formula.ts): roda no navegador (simulação) e no node (npm test).
import { parseFormula, gcd } from "./formula.ts";

export interface Termo {
  c: number; // coeficiente
  f: string; // espécie em texto simples
}
export interface Eq {
  esq: Termo[];
  dir: Termo[];
}
export type Meio = "acido" | "basico";

export interface Esp {
  atomos: Record<string, number>;
  carga: number;
}

/** "Cr2O7^2-" → { Cr: 2, O: 7 }, carga −2. "e^-" é o elétron. */
export function parseEsp(s: string): Esp {
  const [formula, ch] = s.split("^");
  let carga = 0;
  if (ch !== undefined) {
    const m = /^(\d*)([+-])$/.exec(ch);
    if (!m) throw new Error(`carga inválida em ${s}`);
    carga = (m[1] ? parseInt(m[1], 10) : 1) * (m[2] === "+" ? 1 : -1);
  }
  return { atomos: formula === "e" ? {} : parseFormula(formula), carga };
}

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻" };

/** "Cr2O7^2-" → "Cr₂O₇²⁻"; "Fe^3+" → "Fe³⁺"; "H^+" → "H⁺". */
export function fmtEsp(s: string): string {
  const [formula, ch] = s.split("^");
  const f = formula.replace(/\d/g, (d) => SUB[+d]);
  if (ch === undefined) return f;
  const m = /^(\d*)([+-])$/.exec(ch)!;
  return f + (m[1] === "1" || m[1] === "" ? "" : [...m[1]].map((d) => SUP[d]).join("")) + SUP[m[2]];
}

export function contar(lado: Termo[]): Esp {
  const t: Esp = { atomos: {}, carga: 0 };
  for (const { c, f } of lado) {
    const e = parseEsp(f);
    for (const [el, n] of Object.entries(e.atomos)) t.atomos[el] = (t.atomos[el] ?? 0) + n * c;
    t.carga += e.carga * c;
  }
  return t;
}

/** Átomos e carga iguais nos dois lados? */
export function balanceada(eq: Eq): { atomos: boolean; carga: boolean } {
  const L = contar(eq.esq);
  const R = contar(eq.dir);
  const els = new Set([...Object.keys(L.atomos), ...Object.keys(R.atomos)]);
  return { atomos: [...els].every((e) => (L.atomos[e] ?? 0) === (R.atomos[e] ?? 0)), carga: L.carga === R.carga };
}

const lado = (t: Termo[]) => t.map(({ c, f }) => (c === 1 ? "" : c + " ") + fmtEsp(f)).join(" + ");
/** Texto da equação com subscritos e sobrescritos. */
export const fmtEq = (eq: Eq) => `${lado(eq.esq)} → ${lado(eq.dir)}`;

/** "6 H^+ + 2 MnO4^- + 5 NO2^- -> 2 Mn^2+ + 5 NO3^- + 3 H2O" → Eq. Coeficiente opcional. */
export function parseEq(s: string): Eq {
  const lado = (x: string): Termo[] =>
    x.trim().split(" + ").map((t) => {
      const m = /^(\d+) (.+)$/.exec(t.trim());
      return m ? { c: parseInt(m[1], 10), f: m[2] } : { c: 1, f: t.trim() };
    });
  const [a, b] = s.split("->");
  return { esq: lado(a), dir: lado(b) };
}

/** Compara coeficientes de duas equações, ignorando a ordem dos termos. */
export function eqIgual(a: Eq, b: Eq): boolean {
  const m = (t: Termo[]) => Object.fromEntries(t.map(({ c, f }) => [f, c]));
  const same = (x: Record<string, number>, y: Record<string, number>) => Object.keys(x).length === Object.keys(y).length && Object.keys(x).every((k) => x[k] === y[k]);
  return same(m(a.esq), m(b.esq)) && same(m(a.dir), m(b.dir));
}

const mmc = (a: number, b: number) => (a * b) / gcd(a, b);

export interface PassoSemi {
  titulo: string;
  eq: Eq;
}
export interface Semi {
  passos: PassoSemi[]; // 5 estados: original, átomos, O, H, carga
  eletrons: number;
  tipo: "oxidação" | "redução";
}

/**
 * Semirreação em meio ácido, na ordem do roteiro da aula:
 * 1) átomos que não são O nem H; 2) O com H₂O; 3) H com H⁺; 4) carga com e⁻.
 * Cada lado da semirreação tem uma espécie (reagente → produto).
 */
export function balancearSemi(reag: string, prod: string): Semi {
  const A = parseEsp(reag);
  const B = parseEsp(prod);
  const outros = (e: Esp) => Object.keys(e.atomos).filter((x) => x !== "O" && x !== "H");
  const oa = outros(A);
  const ob = outros(B);
  if (oa.length > 1 || ob.length > 1 || oa.join() !== ob.join()) throw new Error(`${reag} → ${prod}: precisa do mesmo elemento (além de O e H) nos dois lados`);
  let cA = 1;
  let cB = 1;
  if (oa.length === 1) {
    const nA = A.atomos[oa[0]];
    const nB = B.atomos[oa[0]];
    const m = mmc(nA, nB);
    cA = m / nA;
    cB = m / nB;
  }
  const mk = (esq: Termo[], dir: Termo[]): Eq => ({ esq: esq.filter((t) => t.c > 0), dir: dir.filter((t) => t.c > 0) });
  const p1 = mk([{ c: cA, f: reag }], [{ c: cB, f: prod }]);
  // O
  const oE = cA * (A.atomos.O ?? 0);
  const oD = cB * (B.atomos.O ?? 0);
  const aguaE = Math.max(0, oD - oE);
  const aguaD = Math.max(0, oE - oD);
  const p2 = mk([{ c: cA, f: reag }, { c: aguaE, f: "H2O" }], [{ c: cB, f: prod }, { c: aguaD, f: "H2O" }]);
  // H
  const hE = cA * (A.atomos.H ?? 0) + 2 * aguaE;
  const hD = cB * (B.atomos.H ?? 0) + 2 * aguaD;
  const protE = Math.max(0, hD - hE);
  const protD = Math.max(0, hE - hD);
  const p3 = mk([{ c: cA, f: reag }, { c: aguaE, f: "H2O" }, { c: protE, f: "H^+" }], [{ c: cB, f: prod }, { c: aguaD, f: "H2O" }, { c: protD, f: "H^+" }]);
  // carga
  const qE = cA * A.carga + protE;
  const qD = cB * B.carga + protD;
  if (qE === qD) throw new Error(`${reag} → ${prod}: não há transferência de elétrons`);
  const eE = Math.max(0, qE - qD);
  const eD = Math.max(0, qD - qE);
  const p4 = mk(
    [{ c: cA, f: reag }, { c: aguaE, f: "H2O" }, { c: protE, f: "H^+" }, { c: eE, f: "e^-" }],
    [{ c: cB, f: prod }, { c: aguaD, f: "H2O" }, { c: protD, f: "H^+" }, { c: eD, f: "e^-" }],
  );
  return {
    passos: [
      { titulo: "Semirreação não balanceada", eq: mk([{ c: 1, f: reag }], [{ c: 1, f: prod }]) },
      { titulo: "1) Balanceie os átomos que não são O nem H", eq: p1 },
      { titulo: "2) Balanceie o O com H₂O", eq: p2 },
      { titulo: "3) Balanceie o H com H⁺", eq: p3 },
      { titulo: "4) Balanceie a carga com e⁻", eq: p4 },
    ],
    eletrons: eE + eD,
    tipo: eE > 0 ? "redução" : "oxidação",
  };
}

const escala = (t: Termo[], k: number): Termo[] => t.map(({ c, f }) => ({ c: c * k, f }));

/** Soma as espécies de dois lados, cancelando o que aparece nos dois: o que sobra fica do lado que tinha mais. */
function simplificar(esq: Termo[], dir: Termo[], ordem: string[]): Eq {
  const net = new Map<string, number>();
  for (const { c, f } of esq) net.set(f, (net.get(f) ?? 0) + c);
  for (const { c, f } of dir) net.set(f, (net.get(f) ?? 0) - c);
  const rank = (f: string) => {
    const i = ordem.indexOf(f);
    if (i >= 0) return i;
    return ordem.length + ["H^+", "OH^-", "H2O"].indexOf(f); // coadjuvantes depois, na ordem H⁺, OH⁻, H₂O
  };
  const out: Eq = { esq: [], dir: [] };
  [...net.entries()]
    .filter(([f, n]) => n !== 0 && f !== "e^-")
    .sort((a, b) => rank(a[0]) - rank(b[0]))
    .forEach(([f, n]) => (n > 0 ? out.esq : out.dir).push({ c: Math.abs(n), f }));
  return out;
}

export interface PassoRedox {
  titulo: string;
  eqs: { rotulo?: string; eq: Eq }[];
}
export interface ResultadoRedox {
  passos: PassoRedox[];
  final: Eq;
  eletrons: number; // e⁻ transferidos na equação final
  oxidante: string; // espécie reduzida (agente oxidante)
  redutor: string; // espécie oxidada (agente redutor)
}

/**
 * Equação completa a partir de duas semirreações não balanceadas (uma de redução, uma de oxidação, em qualquer ordem).
 * Meio básico: balanceia como ácido e depois neutraliza o H⁺ com OH⁻.
 */
export function resolverRedox(semis: [[string, string], [string, string]], meio: Meio): ResultadoRedox {
  const [a, b] = semis.map(([r, p]) => balancearSemi(r, p));
  if (a.tipo === b.tipo) throw new Error("as duas semirreações são de " + a.tipo + ": falta uma de " + (a.tipo === "redução" ? "oxidação" : "redução"));
  const red = a.tipo === "redução" ? a : b;
  const oxi = a.tipo === "redução" ? b : a;
  const redPar = a.tipo === "redução" ? semis[0] : semis[1];
  const oxiPar = a.tipo === "redução" ? semis[1] : semis[0];
  const L = mmc(red.eletrons, oxi.eletrons);
  const kR = L / red.eletrons;
  const kO = L / oxi.eletrons;
  const fim = (s: Semi) => s.passos[4].eq;
  const passos: PassoRedox[] = [
    { titulo: "Semirreação de redução (ganha e⁻)", eqs: [{ eq: fim(red) }] },
    { titulo: "Semirreação de oxidação (perde e⁻)", eqs: [{ eq: fim(oxi) }] },
    {
      titulo: `5) Iguale os elétrons: mmc(${red.eletrons}, ${oxi.eletrons}) = ${L}`,
      eqs: [
        { rotulo: `redução × ${kR}`, eq: { esq: escala(fim(red).esq, kR), dir: escala(fim(red).dir, kR) } },
        { rotulo: `oxidação × ${kO}`, eq: { esq: escala(fim(oxi).esq, kO), dir: escala(fim(oxi).dir, kO) } },
      ],
    },
  ];
  // ordem de exibição: reagentes e produtos na ordem em que o enunciado dá as semirreações
  const ordem = [semis[0][0], semis[1][0], semis[0][1], semis[1][1]];
  const somaEsq = [...escala(fim(red).esq, kR), ...escala(fim(oxi).esq, kO)];
  const somaDir = [...escala(fim(red).dir, kR), ...escala(fim(oxi).dir, kO)];
  const acido = simplificar(somaEsq, somaDir, ordem);
  passos.push({ titulo: "6) Some as duas, cancele e⁻ e simplifique H₂O e H⁺", eqs: [{ eq: acido }] });
  let final = acido;
  if (meio === "basico") {
    const h = acido.esq.find((t) => t.f === "H^+")?.c ?? acido.dir.find((t) => t.f === "H^+")?.c ?? 0;
    if (h > 0) {
      const comOH: Eq = { esq: [...acido.esq, { c: h, f: "OH^-" }], dir: [...acido.dir, { c: h, f: "OH^-" }] };
      passos.push({ titulo: `7) Meio básico: some ${h} OH⁻ aos dois lados (o mesmo tanto de H⁺)`, eqs: [{ eq: comOH }] });
      // do lado do H⁺: H⁺ + OH⁻ → H₂O
      const lado = acido.esq.some((t) => t.f === "H^+") ? "esq" : "dir";
      const conv = (t: Termo[]) => [...t.filter((x) => x.f !== "H^+" && x.f !== "OH^-"), { c: h, f: "H2O" }];
      const outro = (t: Termo[]) => [...t, { c: h, f: "OH^-" }];
      const esq = lado === "esq" ? conv([...acido.esq, { c: h, f: "OH^-" }]) : outro(acido.esq);
      const dir = lado === "dir" ? conv([...acido.dir, { c: h, f: "OH^-" }]) : outro(acido.dir);
      final = simplificar(esq, dir, ordem);
      passos.push({ titulo: "8) H⁺ + OH⁻ → H₂O; simplifique a água", eqs: [{ eq: final }] });
    }
  }
  return { passos, final, eletrons: L, oxidante: redPar[0], redutor: oxiPar[0] };
}
