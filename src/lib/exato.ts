// Valor exato de uma conta, escrito como no caderno: "15π/2", "e³", "−√2/4", "ln(3/2)", "1/(1 + e⁻²)".
// Serve para as respostas de marcar: a tela desenha a expressão como fórmula, e o `npm test` calcula o número dela e
// compara com o gabarito. Função pura, sem React, com import relativo para o node chamar direto.
//
// O que ele lê: número (vírgula decimal), π, e, √, ln, + − · / ( ), expoente em sobrescrito (e⁻², 4¹⁰) ou com ^(…), e a
// multiplicação sem sinal (15π, 2√3, 3(1 + e)). Denominador com produto pede parênteses: 80/(3π).

type No =
  | { t: "num"; v: number; s: string }
  | { t: "cte"; s: "π" | "e" }
  | { t: "neg"; x: No }
  | { t: "soma"; xs: { sinal: 1 | -1; x: No }[] }
  | { t: "prod"; xs: No[] }
  | { t: "frac"; n: No; d: No }
  | { t: "pot"; b: No; e: No }
  | { t: "raiz"; x: No }
  | { t: "ln"; x: No }
  | { t: "par"; x: No };

const SOBRE: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

export function lerExato(s: string): No {
  let i = 0;
  const erro = (m: string): never => {
    throw new Error(`"${s}": ${m} na posição ${i + 1}`);
  };
  const pula = () => {
    while (s[i] === " " || s[i] === "\u00a0") i++;
  };
  const ve = () => {
    pula();
    return s[i] ?? "";
  };
  const comecaAtomo = (c: string) => /[0-9πe√(]/.test(c) || s.startsWith("ln", i);

  const soma = (): No => {
    const xs: { sinal: 1 | -1; x: No }[] = [{ sinal: 1, x: produto() }];
    for (let c = ve(); c === "+" || c === "−" || c === "-"; c = ve()) {
      i++;
      xs.push({ sinal: c === "+" ? 1 : -1, x: produto() });
    }
    return xs.length === 1 ? xs[0].x : { t: "soma", xs };
  };
  const produto = (): No => {
    if (ve() === "−" || ve() === "-") {
      i++;
      return { t: "neg", x: produto() };
    }
    let xs: No[] = [potencia()];
    let depoisDaBarra = false;
    for (;;) {
      const c = ve();
      if (c === "/") {
        i++;
        const n: No = xs.length === 1 ? xs[0] : { t: "prod", xs };
        xs = [{ t: "frac", n, d: potencia() }];
        depoisDaBarra = true;
      } else if (c === "·" || c === "×") {
        i++;
        xs.push(potencia());
        depoisDaBarra = false;
      } else if (comecaAtomo(c)) {
        if (depoisDaBarra) erro("denominador com produto precisa de parênteses");
        if (/[0-9]/.test(c)) erro("falta o sinal antes do número");
        xs.push(potencia());
      } else break;
    }
    return xs.length === 1 ? xs[0] : { t: "prod", xs };
  };
  const potencia = (): No => {
    const b = atomo();
    if (SOBRE[s[i] ?? ""] !== undefined) {
      let n = "";
      while (SOBRE[s[i] ?? ""] !== undefined) n += SOBRE[s[i++]];
      const v = Number(n);
      return { t: "pot", b, e: v < 0 ? { t: "neg", x: { t: "num", v: -v, s: n.slice(1) } } : { t: "num", v, s: n } };
    }
    if (s[i] === "^") {
      i++;
      if (ve() !== "(") erro("expoente precisa de parênteses");
      const e = atomo();
      return { t: "pot", b, e: e.t === "par" ? e.x : e };
    }
    return b;
  };
  const atomo = (): No => {
    const c = ve();
    if (/[0-9]/.test(c)) {
      const m = /^[0-9]+(,[0-9]+)?/.exec(s.slice(i))![0];
      i += m.length;
      return { t: "num", v: Number(m.replace(",", ".")), s: m };
    }
    if (c === "π" || c === "e") {
      i++;
      return { t: "cte", s: c };
    }
    if (c === "√") {
      i++;
      const x = atomo();
      return { t: "raiz", x: x.t === "par" ? x.x : x };
    }
    if (s.startsWith("ln", i)) {
      i += 2;
      return { t: "ln", x: potencia() };
    }
    if (c === "(") {
      i++;
      const x = soma();
      if (ve() !== ")") erro("falta fechar o parêntese");
      i++;
      return { t: "par", x };
    }
    return erro(c ? `não entendi "${c}"` : "a expressão acabou no meio");
  };

  const no = soma();
  if (ve()) erro(`sobrou "${s.slice(i)}"`);
  return no;
}

/** O número da expressão. */
export function valorExato(s: string | No): number {
  const n = typeof s === "string" ? lerExato(s) : s;
  switch (n.t) {
    case "num":
      return n.v;
    case "cte":
      return n.s === "π" ? Math.PI : Math.E;
    case "neg":
      return -valorExato(n.x);
    case "soma":
      return n.xs.reduce((a, p) => a + p.sinal * valorExato(p.x), 0);
    case "prod":
      return n.xs.reduce((a, x) => a * valorExato(x), 1);
    case "frac":
      return valorExato(n.n) / valorExato(n.d);
    case "pot":
      return Math.pow(valorExato(n.b), valorExato(n.e));
    case "raiz":
      return Math.sqrt(valorExato(n.x));
    case "ln":
      return Math.log(valorExato(n.x));
    case "par":
      return valorExato(n.x);
  }
}

const semPar = (n: No) => (n.t === "par" ? n.x : n);

/** A mesma expressão em TeX, com fração empilhada, raiz com teto e expoente em cima. Dentro do expoente a fração fica deitada. */
export function texExato(s: string | No, noExpoente = false): string {
  const n = typeof s === "string" ? lerExato(s) : s;
  const tex = (x: No) => texExato(x, noExpoente);
  switch (n.t) {
    case "num":
      return n.s.replace(",", "{,}");
    case "cte":
      return n.s === "π" ? "\\pi" : "e";
    case "neg":
      return `-${tex(n.x)}`;
    case "soma":
      return n.xs.map((p, k) => `${p.sinal < 0 ? " - " : k ? " + " : ""}${tex(p.x)}`).join("");
    case "prod":
      // número colado em número, ou em ln, precisa do ponto; 15π, 2√3 e 3(1 + e) não
      return n.xs.map((x, k) => (k && (/^[0-9]/.test(tex(x)) || n.xs[k - 1].t === "frac" || n.xs[k - 1].t === "pot") ? "\\cdot " : k && x.t === "ln" ? "\\," : "") + tex(x)).join("");
    case "frac":
      return noExpoente ? `${tex(n.n)}/${tex(n.d)}` : `\\dfrac{${tex(semPar(n.n))}}{${tex(semPar(n.d))}}`;
    case "pot":
      return `${tex(n.b)}^{${texExato(n.e, true)}}`;
    case "raiz":
      return `\\sqrt{${tex(n.x)}}`;
    case "ln": {
      // ln(3/2) e ln 2; parênteses só quando o argumento não é um átomo
      const x = tex(n.x);
      return n.x.t === "par" ? `\\ln${x}` : `\\ln ${x}`;
    }
    case "par": {
      const x = tex(n.x);
      return x.includes("\\dfrac") ? `\\left(${x}\\right)` : `(${x})`;
    }
  }
}

/** Largura aproximada da fórmula, em algarismos: fração conta o lado maior, expoente conta menos. Serve para escolher a grade. */
export function larguraExata(s: string | No): number {
  const n = typeof s === "string" ? lerExato(s) : s;
  const w = larguraExata;
  switch (n.t) {
    case "num":
      return n.s.length;
    case "cte":
      return 1;
    case "neg":
    case "raiz":
    case "par":
      return 1 + w(n.x);
    case "ln":
      return 2 + w(n.x);
    case "soma":
      return n.xs.reduce((a, p) => a + w(p.x) + 2, -2);
    case "prod":
      return n.xs.reduce((a, x, k) => a + w(x) + (k && x.t === "num" ? 1 : 0), 0);
    case "frac":
      return Math.max(w(semPar(n.n)), w(semPar(n.d)));
    case "pot":
      return w(n.b) + 0.7 * w(n.e);
  }
}

const mdc = (a: number, b: number): number => (b ? mdc(b, a % b) : a);

/** O que falta simplificar na expressão, ou null. Só olha o que dá para decidir sem álgebra: frações e raízes de inteiros. */
export function porSimplificar(s: string | No): string | null {
  const n = typeof s === "string" ? lerExato(s) : s;
  if (n.t === "raiz") {
    if (n.x.t === "num" && Number.isInteger(n.x.v)) for (let k = 2; k * k <= n.x.v; k++) if (n.x.v % (k * k) === 0) return `√${n.x.s} sai da raiz`;
    return porSimplificar(n.x);
  }
  if (n.t === "frac") {
    const coef = (x: No): number => {
      const y = semPar(x);
      const v = y.t === "num" ? y.v : y.t === "prod" && y.xs[0].t === "num" ? y.xs[0].v : 1;
      return Number.isInteger(v) ? v : 1;
    };
    const g = mdc(coef(n.n), coef(n.d));
    if (g > 1) return `dá para dividir por ${g}`;
    if (semPar(n.d).t === "raiz" && (semPar(n.d) as { x: No }).x.t === "num") return "raiz no denominador";
    return porSimplificar(n.n) ?? porSimplificar(n.d);
  }
  const filhos: No[] = n.t === "soma" ? n.xs.map((p) => p.x) : n.t === "prod" ? n.xs : n.t === "pot" ? [n.b, n.e] : n.t === "neg" || n.t === "ln" || n.t === "par" ? [n.x] : [];
  for (const f of filhos) {
    const r = porSimplificar(f);
    if (r) return r;
  }
  return null;
}

/** Ordem das alternativas na tela: embaralhada, mas sempre a mesma para o mesmo id. A certa é a primeira do conteúdo. */
export function ordemDe(id: string, n: number): number[] {
  let s = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const r = Array.from({ length: n }, (_, k) => k);
  for (let k = n - 1; k > 0; k--) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    const j = (s >>> 16) % (k + 1); // os bits baixos deste gerador se repetem; os altos, não
    [r[k], r[j]] = [r[j], r[k]];
  }
  return r;
}

/** O que os dois cartões mostram: as alternativas já embaralhadas, com a fórmula e a unidade prontas para a `Linha`. */
export function opcoesExatas(id: string, alternativas: string[], unidade = ""): { texto: string; certa: boolean }[] {
  return ordemDe(id, alternativas.length).map((k) => ({ texto: `$${texExato(alternativas[k])}$${unidade ? ` ${unidade}` : ""}`, certa: k === 0 }));
}
