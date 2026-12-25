// Controles deslizantes do playground, escritos no próprio programa:
//   local T = 300 -- temperatura (K): 100 a 900, passo 50
// Mexer no controle troca o número no código. Puro, para o `npm test`.

export interface Controle {
  nome: string;
  rotulo: string;
  valor: number;
  min: number;
  max: number;
  passo: number;
  /** onde o número está no código */
  de: number;
  ate: number;
}

const NUM = "-?\\d+(?:[.,]\\d+)?";
const RE = new RegExp(`^([ \\t]*local[ \\t]+)([A-Za-z_]\\w*)([ \\t]*=[ \\t]*)(-?\\d+(?:\\.\\d+)?)[ \\t]*--[ \\t]*(.+?):[ \\t]*(${NUM})[ \\t]+a[ \\t]+(${NUM})(?:,[ \\t]*passo[ \\t]+(${NUM}))?[ \\t]*$`, "gm");
const num = (s: string) => Number(s.replace(",", "."));

/** Passo de quem não escreveu: de 1 em 1 se é tudo inteiro; senão, perto de um centésimo do intervalo. */
function passoPadrao(min: number, max: number, valor: number) {
  if ([min, max, valor].every(Number.isInteger)) return 1;
  const p = 10 ** Math.floor(Math.log10((max - min) / 100));
  return [1, 2, 5, 10].map((k) => k * p).find((k) => k >= ((max - min) / 100) * 0.999)!;
}

export function controles(codigo: string): Controle[] {
  const out: Controle[] = [];
  for (const m of codigo.matchAll(RE)) {
    const [, local, nome, igual, valor, rotulo, a, b, p] = m;
    const [min, max] = [num(a), num(b)];
    const passo = p ? num(p) : passoPadrao(min, max, Number(valor));
    if (!(max > min) || !(passo > 0)) continue;
    const de = m.index + local.length + nome.length + igual.length;
    out.push({ nome, rotulo: rotulo.trim(), valor: Number(valor), min, max, passo, de, ate: de + valor.length });
  }
  return out;
}

/** O código com o número daquele controle trocado, sem casas a mais (0.3, e não 0.30000000000000004). */
export function comValor(codigo: string, c: Controle, v: number): string {
  const casas = (String(c.passo).split(".")[1] ?? "").length || (String(c.min).split(".")[1] ?? "").length;
  return codigo.slice(0, c.de) + String(Number(v.toFixed(casas))) + codigo.slice(c.ate);
}
