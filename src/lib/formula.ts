// Fórmulas químicas em texto simples ("Ca3(PO4)2"): contagem de átomos e subscritos para exibição.
// Puro, sem dependências: roda no navegador (simulação de balanceamento) e no node (npm test).

export type Atoms = Record<string, number>;

/** "Ca(OH)2" → { Ca: 1, O: 2, H: 2 }. Aceita parênteses aninhados; não aceita hidratos nem cargas. */
export function parseFormula(f: string): Atoms {
  let i = 0;
  const num = () => {
    let s = "";
    while (i < f.length && /\d/.test(f[i])) s += f[i++];
    return s ? parseInt(s, 10) : 1;
  };
  const group = (): Atoms => {
    const out: Atoms = {};
    const add = (a: Atoms, k: number) => {
      for (const [el, n] of Object.entries(a)) out[el] = (out[el] ?? 0) + n * k;
    };
    while (i < f.length && f[i] !== ")") {
      if (f[i] === "(") {
        i++;
        const inner = group();
        if (f[i] !== ")") throw new Error(`parêntese sem fechar em ${f}`);
        i++;
        add(inner, num());
      } else {
        const m = /^[A-Z][a-z]?/.exec(f.slice(i));
        if (!m) throw new Error(`símbolo inválido em ${f} (posição ${i})`);
        i += m[0].length;
        add({ [m[0]]: 1 }, num());
      }
    }
    return out;
  };
  const r = group();
  if (i < f.length) throw new Error(`parêntese sobrando em ${f}`);
  return r;
}

/** Soma de uma lado da equação: Σ coef × átomos. */
export function countSide(formulas: string[], coefs: number[]): Atoms {
  const t: Atoms = {};
  formulas.forEach((f, k) => {
    for (const [el, n] of Object.entries(parseFormula(f))) t[el] = (t[el] ?? 0) + n * coefs[k];
  });
  return t;
}

const SUB = "₀₁₂₃₄₅₆₇₈₉";
/** "Ca3(PO4)2" → "Ca₃(PO₄)₂" */
export const sub = (f: string) => f.replace(/\d/g, (d) => SUB[+d]);

export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}
