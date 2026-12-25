import type { Json } from "@/content/types";

const vazio = (x: unknown) => typeof x === "object" && x !== null && Object.keys(x).length === 0;

/** Igualdade estrutural com tolerância relativa para números (mínimo absoluto = tol). */
export function close(a: Json | undefined, b: Json, tol: number): boolean {
  if (vazio(a) && vazio(b)) return true; // o Lua não distingue lista vazia de tabela sem campos
  if (typeof a === "number" && typeof b === "number") {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
    return Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  }
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => close(x, b[i], tol));
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
    const ka = Object.keys(a).sort();
    const kb = Object.keys(b).sort();
    return ka.join() === kb.join() && ka.every((k) => close(a[k], b[k], tol));
  }
  return a === b;
}

/** Aceita "1,5" e "1.5", fração "4/3" e potência de dez como "1,2e-3", "1,2·10^-3" ou "1,2 × 10⁻³". Campo vazio ou texto dá NaN. */
export function parseNum(s: string): number {
  const partes = s
    .replace(/\s/g, "")
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (e) => `^${[...e].map((c) => (c === "⁻" ? "-" : "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c))).join("")}`)
    .replace(/[−–]/g, "-")
    .replace(/[x×·*]10\^([-+]?\d+)/gi, "e$1")
    .split("/");
  const [a, b] = partes.map((p) => (p ? Number(p.replace(",", ".")) : NaN));
  if (partes.length === 1) return a;
  return partes.length === 2 && b !== 0 ? a / b : NaN;
}

export function fmt(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return "∞";
  const a = Math.abs(n);
  if (a < 1e-10) return "0"; // resto de conta em ponto flutuante: cos 90° dá 6 × 10⁻¹⁷
  if (a >= 1e5 || a < 1e-3) return sci(n, digits);
  return Number(n.toPrecision(digits + 1)).toLocaleString("pt-BR", { maximumFractionDigits: 4 });
}

const SUPM: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
/** Notação científica de livro: 1,80 × 10⁻⁵ (espaços não separáveis: não quebra em duas linhas). */
export function sci(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return "∞";
  if (n === 0) return "0";
  const [m, e] = n.toExponential(digits - 1).split("e");
  return `${m.replace(".", ",")}\u00A0×\u00A010${[...String(parseInt(e, 10))].map((c) => SUPM[c]).join("")}`;
}
