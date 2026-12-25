// Do que o ect.plot anotou (src/lua/ect/plot.lua) para medidas na tela: escala, marcas dos eixos, legenda e o lugar de cada coisa.
// Puro, sem tela: quem desenha é components/playground/figura.tsx, e o `npm test` confere que nada sai do quadro nem encavala.
import type { EixosFigura, FiguraLua, ItemFigura } from "./lua-harness.ts";
import { larguraTexto, quebrar } from "./largura-texto.ts";

export const LETRA = 11; // números dos eixos
export const TITULO = 13;
const ALTURA_LETRA = 14;

export interface Marco {
  px: number;
  s: string;
  /** onde fica o texto, quando no lugar da marca ele sairia da tela */
  tx?: number;
}
export type Marca =
  | { t: "linha"; d: string; cor: string; tracejada?: boolean }
  | { t: "area"; d: string; cor: string; hachura?: boolean; opaco?: boolean; liso?: boolean }
  | { t: "pontos"; pts: [number, number][]; cor: string; vazio?: boolean }
  | { t: "barra"; x: number; y: number; w: number; h: number; cor: string }
  | { t: "seta"; x1: number; y1: number; x2: number; y2: number; cor: string }
  | { t: "casas"; d: string; cor: string; forca: number; colado: boolean }
  | { t: "texto"; x: number; y: number; s: string; cor: string; ancora: "start" | "middle" | "end"; caixa?: { x: number; y: number; w: number; h: number }; negativo?: boolean };

export interface EntradaLegenda {
  x: number;
  y: number;
  s: string;
  cor: string;
  t: "linha" | "pontos" | "area";
  tracejada?: boolean;
  vazio?: boolean;
}
/** Uma linha ou um conjunto de pontos, nos números do gráfico, para ler valores com o dedo e para a tabela. */
export interface Serie {
  nome: string;
  cor: string;
  x: number[];
  y: number[];
}
export interface Escala {
  w: number;
  h: number;
  /** o quadro do gráfico, dentro das margens */
  q: { x: number; y: number; w: number; h: number };
  px: (x: number) => number;
  py: (y: number) => number;
  /** o caminho de volta: do lugar na tela para o x do gráfico */
  deX: (px: number) => number;
  eixos: EixosFigura;
  marcosX: Marco[];
  marcosY: Marco[];
  zeroX?: number;
  zeroY?: number;
  titulo: Marco[];
  rotuloX?: Marco & { y: number };
  rotuloY?: Marco & { y: number };
  legenda: EntradaLegenda[];
  /** barras deitadas: o nome fica à esquerda e o valor cresce para a direita */
  deitadas: boolean;
  /** nomes das colunas de um mapa: em cima dele, e na diagonal quando não cabem */
  noAlto: boolean;
  inclinadas: boolean;
  nBarras: number;
  gruposBarras: number;
  maiorCasa: number;
}

export const numerosDe = (p: string): number[] => (p === "" ? [] : p.split(",").map((s) => (s === "x" ? NaN : Number(s))));
const menos = (s: string) => s.replace("-", "−");
const SUP: Record<string, string> = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const potencia = (e: number) => `10${[...String(e)].map((c) => SUP[c]).join("")}`;

/** Número como se escreve: 1234,5 e −0,03; muito grande ou muito pequeno vira potência de dez. */
export function numero(v: number, alg = 4): string {
  if (!Number.isFinite(v)) return Number.isNaN(v) ? "—" : v > 0 ? "∞" : "−∞";
  const a = Math.abs(v);
  if (a < 1e-12) return "0";
  if (a >= 1e6 || a < 1e-4) {
    const [m, e] = v.toExponential(alg - 1).split("e");
    return menos(`${m.replace(/\.?0+$/, "").replace(".", ",")} × ${potencia(Number(e))}`);
  }
  return menos(Number(v.toPrecision(alg)).toLocaleString("pt-BR", { maximumFractionDigits: 8, useGrouping: false }));
}

/** Marcas redondas (1, 2 ou 5 vezes uma potência de dez) dentro de [a, b], umas `quantas`. */
export function redondas(a: number, b: number, quantas: number, inteiras = false): { v: number[]; passo: number } {
  const bruto = (b - a) / Math.max(1, quantas);
  const p = 10 ** Math.floor(Math.log10(bruto));
  let passo = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= bruto * 0.999)!;
  if (inteiras) passo = Math.max(1, passo);
  const v: number[] = [];
  for (let i = Math.ceil(a / passo - 1e-9); i <= Math.floor(b / passo + 1e-9); i++) v.push(i * passo);
  return { v, passo };
}

/** Os textos das marcas, todos com as mesmas casas. Fora de 0,001 a 100 000, a potência de dez vai para o nome do eixo. */
function rotulos(v: number[], passo: number): { s: string[]; vezes: string } {
  const maior = Math.max(...v.map(Math.abs), passo);
  const e = maior >= 1e5 || maior < 1e-2 ? Math.floor(Math.log10(maior)) : 0;
  const casas = Math.max(0, -Math.floor(Math.log10(passo / 10 ** e) + 1e-9));
  const texto = (x: number) => (Math.abs(x) < passo / 1e6 ? "0" : menos((x / 10 ** e).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas, useGrouping: false })));
  return { s: v.map(texto), vezes: e ? `×${potencia(e)}` : "" };
}

/** Junta dois textos do nome do eixo: "P (atm)" e "×10⁵". */
const nomeDoEixo = (nome: string | undefined, vezes: string) => [nome, vezes && (nome ? `(${vezes})` : vezes)].filter(Boolean).join(" ");

const eixosDe = (f: FiguraLua): EixosFigura => (Array.isArray(f.eixos) ? {} : f.eixos);
const todos = (f: FiguraLua) => [...f.itens, ...(f.quadros ?? []).flat()];

/** Extremos do que está desenhado. Texto e seta pedem folga em volta; linha pode encostar na borda. */
function extremos(itens: ItemFigura[], eixo: 0 | 1, log: boolean) {
  let a = Infinity, b = -Infinity, folga = false, inteiros = true;
  const vale = (v: number) => {
    if (!Number.isFinite(v) || (log && v <= 0)) return;
    if (v < a) a = v;
    if (v > b) b = v;
    if (!Number.isInteger(v)) inteiros = false;
  };
  for (const i of itens) {
    if (i.t === "barras") continue;
    const p = numerosDe(i.t === "mapa" ? i.onde! : i.p);
    for (let k = eixo; k < p.length; k += 2) vale(p[k]);
    if (i.t === "pontos" || i.t === "seta" || i.t === "texto" || i.t === "area") folga = true;
  }
  return { a, b, folga, inteiros };
}

/** Tudo que não depende do quadro da animação: assim os eixos não pulam de um quadro para o outro. */
export function escala(f: FiguraLua, w: number): Escala {
  const eixos = eixosDe(f);
  const itens = todos(f);
  const barras = itens.filter((i) => i.t === "barras");
  const outros = itens.some((i) => i.t !== "barras");
  const nBarras = Math.max(0, ...barras.map((b) => numerosDe(b.p).length));
  const gruposBarras = f.quadros ? Math.max(f.itens.filter((i) => i.t === "barras").length + Math.max(0, ...f.quadros.map((q) => q.filter((i) => i.t === "barras").length)), 1) : Math.max(1, barras.length);
  const nomes = barras[0]?.nomes ?? [];
  const maiorNome = Math.max(0, ...nomes.map((n) => larguraTexto(n, LETRA)));
  const casa = itens.find((i) => i.t === "mapa" && i.matriz);
  const maiorCasa = Math.max(1e-300, ...itens.filter((i) => i.t === "mapa").flatMap((i) => numerosDe(i.p).filter(Number.isFinite).map(Math.abs)));

  // ---- título e legenda, no alto
  const titulo = eixos.titulo ? quebrar(String(eixos.titulo), w - 8, TITULO * 1.06).map((s, i) => ({ px: 4 + TITULO + i * 17, s })) : [];
  let topo = titulo.length ? titulo.length * 17 + 12 : 6;
  const legenda: EntradaLegenda[] = [];
  let lx = 4;
  for (const i of itens) {
    if (!i.nome || i.t === "seta" || i.t === "texto" || i.t === "mapa") continue;
    const t = i.t === "pontos" ? "pontos" : i.t === "area" || i.t === "barras" ? "area" : "linha";
    const nome = encurta(i.nome, w - 30, LETRA + 1);
    if (legenda.some((e) => e.s === nome && e.cor === i.cor && e.t === t)) continue;
    const larg = 22 + larguraTexto(nome, LETRA + 1);
    if (lx > 4 && lx + larg > w - 4) (lx = 4), (topo += 18);
    legenda.push({ x: lx, y: topo + 9, s: nome, cor: i.cor, t, tracejada: i.tracejada, vazio: i.vazio });
    lx += larg + 14;
  }
  if (legenda.length) topo += 22;
  if (itens.some((i) => i.t === "seta" && i.nome)) topo += 12; // o nome fica depois da ponta, que pode estar no alto

  // ---- limites
  const X = extremos(itens, 0, !!eixos.logx), Y = extremos(itens, 1, !!eixos.logy);
  if (barras.length) {
    const vs = barras.flatMap((b) => numerosDe(b.p)).filter(Number.isFinite);
    Y.a = Math.min(Y.a, 0, ...vs);
    Y.b = Math.max(Y.b, 0, ...vs);
    X.a = Math.min(X.a, 0.5);
    X.b = Math.max(X.b, nBarras + 0.5);
  }
  const limite = (e: typeof X, min: number | undefined, max: number | undefined, log: boolean, folga: number, base: boolean) => {
    const t = (v: number) => (log ? Math.log10(v) : v);
    let a = Number.isFinite(e.a) ? t(e.a) : log ? 0 : 0;
    let b = Number.isFinite(e.b) ? t(e.b) : a + 1;
    if (b - a < 1e-12 * Math.max(1, Math.abs(a))) {
      const d = log ? 0.5 : Math.abs(a) > 0 ? Math.abs(a) * 0.5 : 1;
      a -= d;
      b += d;
    }
    const d = (b - a) * folga;
    const [a0, b0] = [a, b];
    a -= base && a0 === 0 ? 0 : d;
    b += base && b0 === 0 ? 0 : d;
    if (min !== undefined && !(log && min <= 0)) a = t(min);
    if (max !== undefined && !(log && max <= 0)) b = t(max);
    if (!(b > a)) b = a + 1;
    return [a, b];
  };
  const soMapa = !!casa && !itens.some((i) => i.t !== "mapa" && i.t !== "texto");
  const mapaDeFuncao = itens.some((i) => i.t === "mapa" && !i.matriz);
  let [x0, x1] = soMapa ? [X.a, X.b] : limite(X, eixos.x0, eixos.x1, !!eixos.logx, !barras.length && X.folga && !mapaDeFuncao ? 0.05 : 0, false);
  let [y0, y1] = soMapa ? [Y.a, Y.b] : limite(Y, eixos.y0, eixos.y1, !!eixos.logy, mapaDeFuncao ? 0 : barras.length ? 0.14 : 0.06, barras.length > 0);

  // ---- barras: em pé, se os nomes couberem embaixo; senão, deitadas
  const deitadas = barras.length > 0 && !outros && (maiorNome > (w - 50) / nBarras - 6 || nBarras > 16);
  const iguais = !!eixos.iguais || !!casa;
  const esconder = !!eixos.esconder;
  const semMarcos = esconder || soMapa;

  // ---- margens
  let h = deitadas ? 0 : Math.round(Math.min(380, Math.max(200, w * 0.62)));
  const marcos = (a: number, b: number, log: boolean, espaco: number, tam: number, inteiros: boolean): { v: number[]; s: string[]; vezes: string } => {
    if (!log) {
      const { v, passo } = redondas(a, b, Math.max(2, Math.floor(tam / espaco)), inteiros);
      return { v, ...rotulos(v, passo) };
    }
    const de = Math.ceil(a - 1e-9), ate = Math.floor(b + 1e-9);
    const cada = Math.max(1, Math.ceil((ate - de) / Math.max(1, Math.floor(tam / espaco))));
    if (ate - de >= 1) {
      const v = Array.from({ length: ate - de + 1 }, (_, i) => de + i).filter((e) => (e - de) % cada === 0);
      return { v, s: v.map((e) => (Math.abs(e) <= 3 ? numero(10 ** e) : potencia(e))), vezes: "" };
    }
    const { v } = redondas(10 ** a, 10 ** b, Math.max(2, Math.floor(tam / espaco)));
    return { v: v.map(Math.log10), s: v.map((x) => numero(x)), vezes: "" };
  };

  let esq = 6, dir = 8, baixo = 6, yDoMapa = 0, inclinadas = false;
  let mx: ReturnType<typeof marcos> = { v: [], s: [], vezes: "" }, my = mx;
  if (deitadas) {
    const alto = nBarras * Math.max(22, gruposBarras * 15 + 8);
    esq = Math.min(maiorNome + 10, w * 0.45);
    dir = 10 + Math.max(...barras.flatMap((b) => numerosDe(b.p).map((v) => larguraTexto(numero(v), LETRA))));
    h = topo + alto + 8 + (eixos.y ? 18 : 0);
    baixo = 8 + (eixos.y ? 18 : 0);
  } else if (soMapa) {
    esq = casa!.linhas ? Math.min(w * 0.35, 8 + Math.max(...casa!.linhas.map((s) => larguraTexto(s, LETRA)))) : 4;
    dir = 4;
    baixo = 4 + (eixos.x ? 18 : 0);
    if (eixos.y) (topo += 16), (yDoMapa = topo - 5);
    // casas quadradas, sem passar da largura nem ficar enormes, no meio da tela
    const lado = Math.min((w - esq - dir) / casa!.c!, 56, 420 / casa!.l!);
    esq += (w - esq - dir - lado * casa!.c!) / 2;
    if (casa!.colunas) {
      const maior = Math.max(...casa!.colunas.map((s) => larguraTexto(s, LETRA)));
      inclinadas = maior > lado - 2; // nome maior que a casa sai na diagonal
      topo += inclinadas ? 12 + maior * 0.71 : 18;
    }
    h = topo + lado * casa!.l! + baixo;
    dir = w - esq - lado * casa!.c!;
  } else {
    const nomesY = (alto: number) => {
      my = marcos(y0, y1, !!eixos.logy, 34, alto, false);
      esq = 8 + Math.max(10, ...my.s.map((s) => larguraTexto(s, LETRA)));
    };
    if (!semMarcos) {
      if (eixos.y || Math.max(Math.abs(Y.a), Math.abs(Y.b)) >= 1e5) topo += 16;
      baixo = 20 + (eixos.x || (!barras.length && Math.max(Math.abs(X.a), Math.abs(X.b)) >= 1e5) ? 17 : 0);
      dir = 12;
      nomesY(h - topo - baixo);
    }
    if (iguais) {
      // a mesma escala nos dois eixos: a altura sai do desenho, e o que sobra de largura vira margem nos limites
      const [a0, a1, b0, b1] = [x0, x1, y0, y1], teto = Math.min(460, w * 1.1);
      for (let vez = 0; vez < 2; vez++) { // duas vezes: a margem dos números muda a largura, e a largura muda os números
        const util = w - esq - dir;
        const k = Math.min(util / (a1 - a0), teto / (b1 - b0));
        const alto = Math.max(110, k * (b1 - b0));
        [x0, x1] = [(a0 + a1 - util / k) / 2, (a0 + a1 + util / k) / 2];
        [y0, y1] = [(b0 + b1 - alto / k) / 2, (b0 + b1 + alto / k) / 2];
        h = Math.round(topo + alto + baixo);
        if (!semMarcos && vez === 0) nomesY(alto);
      }
      if (!semMarcos) my = marcos(y0, y1, false, 34, h - topo - baixo, false);
    }
  }
  const q = { x: esq, y: topo, w: w - esq - dir, h: h - topo - baixo };
  if (!semMarcos && !barras.length) {
    // tantas marcas quantas couberem sem encostar uma na outra
    for (let espaco = 58; ; espaco *= 1.25) {
      mx = marcos(x0, x1, !!eixos.logx, espaco, q.w, X.inteiros);
      const maior = Math.max(0, ...mx.s.map((s) => larguraTexto(s, LETRA)));
      if (mx.v.length < 2 || maior + 8 <= ((mx.v[1] - mx.v[0]) / (x1 - x0)) * q.w || espaco > 400) break;
    }
  }

  const kx = q.w / (x1 - x0), ky = q.h / (y1 - y0);
  const lx10 = !!eixos.logx, ly10 = !!eixos.logy;
  const posX = (t: number) => q.x + (t - x0) * kx, posY = (t: number) => q.y + q.h - (t - y0) * ky;
  const px = (v: number) => (lx10 ? (v > 0 ? posX(Math.log10(v)) : NaN) : posX(v));
  const py = (v: number) => (ly10 ? (v > 0 ? posY(Math.log10(v)) : NaN) : posY(v));

  const e: Escala = {
    w, h, q, px, py,
    deX: (p) => { const t = x0 + (p - q.x) / kx; return lx10 ? 10 ** t : t; },
    eixos, marcosX: [], marcosY: [], titulo, legenda, deitadas, inclinadas, noAlto: soMapa, nBarras, gruposBarras, maiorCasa,
  };
  if (deitadas) {
    const a = Math.min(0, y0), b = Math.max(y1, 0), k = q.w / (b - a);
    e.px = (v) => q.x + (v - a) * k; // na barra deitada, o valor anda para a direita
    e.zeroX = e.px(0);
    const passo = q.h / nBarras;
    e.marcosY = nomes.map((s, i) => ({ px: q.y + (i + 0.5) * passo, s: encurta(s, esq - 8) }));
    if (eixos.y) e.rotuloX = { px: q.x, y: h - 6, s: eixos.y };
    return e;
  }
  if (soMapa) {
    const lado = q.w / casa!.c!;
    if (casa!.linhas) e.marcosY = casa!.linhas.map((s, i) => ({ px: q.y + (i + 0.5) * lado, s: encurta(s, esq - 6) }));
    if (casa!.colunas) e.marcosX = casa!.colunas.map((s, i) => ({ px: q.x + (i + 0.5) * lado, s }));
    if (eixos.x) e.rotuloX = { px: q.x + q.w, y: h - 5, s: eixos.x };
    if (eixos.y) e.rotuloY = { px: 4, y: yDoMapa, s: eixos.y };
    return e;
  }
  if (semMarcos) return e;
  e.marcosY = my.v.map((v, i) => ({ px: posY(v), s: my.s[i] }));
  e.marcosX = (barras.length ? nomes.map((s, i) => ({ px: posX(i + 1), s })) : mx.v.map((v, i) => ({ px: posX(v), s: mx.s[i] }))).map((m) => {
    const meia = larguraTexto(m.s, LETRA) / 2 + 1;
    return { ...m, tx: Math.max(meia, Math.min(w - meia, m.px)) };
  });
  if (!ly10 && y0 <= 0 && y1 >= 0) e.zeroY = posY(0);
  if (!lx10 && !barras.length && x0 < 0 && x1 > 0) e.zeroX = posX(0);
  const nx = nomeDoEixo(eixos.x, mx.vezes), ny = nomeDoEixo(eixos.y, my.vezes);
  if (nx) e.rotuloX = { px: q.x + q.w, y: h - 5, s: nx };
  if (ny) e.rotuloY = { px: 4, y: q.y - 8, s: ny };
  return e;
}

function encurta(s: string, max: number, px = LETRA) {
  if (larguraTexto(s, px) <= max) return s;
  let t = s;
  while (t.length > 1 && larguraTexto(t + "…", px) > max) t = t.slice(0, -1);
  return t.trimEnd() + "…";
}

const r1 = (v: number) => Math.round(v * 10) / 10;
/** Caminho SVG. Buraco (número que não é finito) começa um traço novo, e o que passa muito do quadro é preso perto da borda. */
function caminho(p: number[], e: Escala, fecha = false): string {
  let d = "", novo = true;
  const teto = 4 * (e.w + e.h);
  const prende = (v: number) => Math.max(-teto, Math.min(teto, v));
  for (let k = 0; k + 1 < p.length; k += 2) {
    const x = e.px(p[k]), y = e.py(p[k + 1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      novo = true;
      continue;
    }
    d += `${novo ? "M" : "L"}${r1(prende(x))} ${r1(prende(y))}`;
    novo = false;
  }
  return fecha && d ? d + "Z" : d;
}

/** As marcas de um conjunto de itens (os fixos, ou os de um quadro), na ordem em que o programa desenhou. */
export function marcas(itens: ItemFigura[], e: Escala, barraDe = 0): Marca[] {
  const out: Marca[] = [];
  const depois: Marca[] = []; // rótulos ficam por cima de tudo
  const ocupado: { x: number; y: number; w: number; h: number }[] = [];
  let grupo = barraDe;
  for (const i of itens) {
    const p = numerosDe(i.p);
    if (i.t === "linha") out.push({ t: "linha", d: caminho(p, e), cor: i.cor, tracejada: i.tracejada });
    else if (i.t === "area") out.push({ t: "area", d: caminho(p, e, true), cor: i.cor, hachura: i.hachura, opaco: i.opaco, liso: i.liso });
    else if (i.t === "segmentos") {
      let d = "";
      for (let k = 0; k + 3 < p.length; k += 4) d += `M${r1(e.px(p[k]))} ${r1(e.py(p[k + 1]))}L${r1(e.px(p[k + 2]))} ${r1(e.py(p[k + 3]))}`;
      out.push({ t: "linha", d, cor: i.cor });
    } else if (i.t === "pontos") {
      const pts: [number, number][] = [];
      for (let k = 0; k + 1 < p.length; k += 2) {
        const x = e.px(p[k]), y = e.py(p[k + 1]);
        if (Number.isFinite(x) && Number.isFinite(y)) pts.push([r1(x), r1(y)]);
      }
      out.push({ t: "pontos", pts, cor: i.cor, vazio: i.vazio });
    } else if (i.t === "seta") {
      const [x1, y1, x2, y2] = [e.px(p[0]), e.py(p[1]), e.px(p[2]), e.py(p[3])];
      if (![x1, y1, x2, y2].every(Number.isFinite)) continue;
      out.push({ t: "seta", x1, y1, x2, y2, cor: i.cor });
      if (i.nome) depois.push(rotuloDaSeta(i.nome, [x1, y1, x2, y2], e, ocupado));
    } else if (i.t === "texto") {
      const x = e.px(p[0]), y = e.py(p[1]), s = i.s ?? "";
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      const larg = larguraTexto(s, 12);
      if (i.caixa) {
        const cw = Math.max(22, larg + 12);
        depois.push({ t: "texto", x, y: y + 4, s, cor: i.cor, ancora: "middle", caixa: { x: x - cw / 2, y: y - 11, w: cw, h: 22 } });
      } else {
        // o texto não sai do quadro: perto da borda, encosta nela
        const meio = Math.max(2 + larg / 2, Math.min(e.w - 2 - larg / 2, x));
        depois.push({ t: "texto", x: meio, y: y + 4, s, cor: i.cor, ancora: "middle" });
      }
    } else if (i.t === "barras") {
      const g = grupo++;
      const faixa = (e.deitadas ? e.q.h : e.q.w) / e.nBarras;
      const vao = Math.min(faixa * 0.3, 14);
      const grossa = Math.min((faixa - vao) / e.gruposBarras, 46);
      const comeco = (faixa - grossa * e.gruposBarras) / 2 + g * grossa;
      p.forEach((v, k) => {
        if (!Number.isFinite(v)) return;
        const s = numero(v), larg = larguraTexto(s, LETRA);
        if (e.deitadas) {
          const y = e.q.y + k * faixa + comeco, a = e.px(Math.min(0, v)), b = e.px(Math.max(0, v));
          out.push({ t: "barra", x: a, y: y + 1, w: Math.max(b - a, 1), h: Math.max(grossa - 2, 2), cor: i.cor });
          depois.push({ t: "texto", x: b + 5, y: y + grossa / 2 + 4, s, cor: "tinta", ancora: "start" });
        } else {
          const x = e.q.x + k * faixa + comeco, a = e.py(Math.max(0, v)), b = e.py(Math.min(0, v));
          out.push({ t: "barra", x: x + 1, y: a, w: Math.max(grossa - 2, 2), h: Math.max(b - a, 1), cor: i.cor });
          if (larg <= faixa / e.gruposBarras + 4) depois.push({ t: "texto", x: x + grossa / 2, y: v >= 0 ? a - 5 : b + 12, s, cor: "tinta", ancora: "middle" });
        }
      });
    } else if (i.t === "mapa") {
      const [ax, ay, bx, by] = numerosDe(i.onde!), c = i.c!, l = i.l!;
      const X0 = e.px(ax), Y0 = e.py(by), cw = (e.px(bx) - X0) / c, ch = (e.py(ay) - Y0) / l;
      const solto = i.matriz && cw >= 14 ? 1 : 0; // vão da cor do fundo entre as casas
      const niveis = new Map<string, string>(); // casas de mesma cor num traço só: 4 096 casas viram poucas dezenas de peças
      p.forEach((v, k) => {
        if (!Number.isFinite(v)) return;
        const n = Math.round((Math.abs(v) / e.maiorCasa) * 20), chave = `${v < 0 ? "-" : "+"}${n}`;
        const x = r1(X0 + (k % c) * cw + solto), y = r1(Y0 + Math.floor(k / c) * ch + solto);
        niveis.set(chave, (niveis.get(chave) ?? "") + `M${x} ${y}h${r1(cw - 2 * solto)}v${r1(ch - 2 * solto)}h${-r1(cw - 2 * solto)}z`);
        if (i.numeros) {
          const s = numero(v, 2);
          if (larguraTexto(s, LETRA) <= cw - 4 && ch >= 14) depois.push({ t: "texto", x: X0 + ((k % c) + 0.5) * cw, y: Y0 + (Math.floor(k / c) + 0.5) * ch + 4, s, cor: "tinta", ancora: "middle", negativo: n >= 12 });
        }
      });
      for (const [k, d] of niveis) out.push({ t: "casas", d, cor: k[0] === "-" ? "vermelho" : "azul", forca: Number(k.slice(1)) / 20, colado: !solto });
    }
  }
  return [...out, ...depois];
}

/** Nome de um vetor: perto da ponta, do lado para onde ele aponta, e sem cair em cima de outro nome. */
function rotuloDaSeta(s: string, [x1, y1, x2, y2]: number[], e: Escala, ocupado: { x: number; y: number; w: number; h: number }[]): Marca {
  const larg = larguraTexto(s, 12), tam = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [ux, uy] = [(x2 - x1) / tam, (y2 - y1) / tam];
  const lugares: [number, number][] = [
    [x2 + ux * (10 + larg / 2) , y2 + uy * 13],
    [x2 - uy * (8 + larg / 2), y2 + ux * 14],
    [x2 + uy * (8 + larg / 2), y2 - ux * 14],
    [(x1 + x2) / 2 - uy * (8 + larg / 2), (y1 + y2) / 2 + ux * 14],
    [(x1 + x2) / 2 + uy * (8 + larg / 2), (y1 + y2) / 2 - ux * 14],
  ];
  const caixa = ([x, y]: [number, number]) => ({ x: x - larg / 2 - 2, y: y - 8, w: larg + 4, h: 16 });
  const cabe = (c: ReturnType<typeof caixa>) => c.x >= 0 && c.x + c.w <= e.w && c.y >= e.q.y - 13 && c.y + c.h <= e.q.y + e.q.h + 2;
  const livre = (c: ReturnType<typeof caixa>) => ocupado.every((o) => c.x + c.w <= o.x || o.x + o.w <= c.x || c.y + c.h <= o.y || o.y + o.h <= c.y);
  const [x, y] = lugares.find((l) => cabe(caixa(l)) && livre(caixa(l))) ?? lugares.find((l) => cabe(caixa(l))) ?? lugares[0];
  ocupado.push(caixa([x, y]));
  return { t: "texto", x: Math.max(2 + larg / 2, Math.min(e.w - 2 - larg / 2, x)), y: y + 4, s, cor: "tinta", ancora: "middle" };
}

/** Linhas e pontos com os números de verdade, para ler no gráfico e na tabela. */
export function series(itens: ItemFigura[], eixos: EixosFigura): Serie[] {
  return itens.flatMap((i) => {
    if (i.t !== "linha" && i.t !== "pontos") return [];
    const p = numerosDe(i.p);
    const s: Serie = { nome: i.nome ?? eixos.y ?? "y", cor: i.cor, x: [], y: [] };
    for (let k = 0; k + 1 < p.length; k += 2) if (Number.isFinite(p[k])) (s.x.push(p[k]), s.y.push(p[k + 1]));
    return s.x.length ? [s] : [];
  });
}

/** Dá para ler "y neste x" quando toda linha anda sempre para a direita: gráfico de função, e não desenho. */
export const ehFuncao = (ss: Serie[], eixos: EixosFigura) => ss.length > 0 && !eixos.esconder && ss.every((s) => s.x.length > 1 && s.x.every((x, k) => k === 0 || x > s.x[k - 1]));

/** Índice do ponto com x mais perto de `x` (a lista está em ordem crescente). */
export function maisPerto(xs: number[], x: number): number {
  let a = 0, b = xs.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (xs[m] <= x) a = m;
    else b = m;
  }
  return Math.abs(xs[b] - x) < Math.abs(xs[a] - x) ? b : a;
}

/** O gráfico em palavras, para quem não vê a tela. */
export function descreve(f: FiguraLua): string {
  const e = eixosDe(f), itens = todos(f);
  const nomes = [...new Set(itens.map((i) => i.nome).filter(Boolean))];
  const cont: Record<string, number> = {};
  for (const i of [...f.itens, ...(f.quadros?.[0] ?? [])]) cont[i.t] = (cont[i.t] ?? 0) + 1;
  const NOME: Record<string, [string, string]> = { linha: ["linha", "linhas"], pontos: ["conjunto de pontos", "conjuntos de pontos"], barras: ["grupo de barras", "grupos de barras"], seta: ["vetor", "vetores"], area: ["área", "áreas"], mapa: ["mapa de cores", "mapas de cores"], segmentos: ["curva de nível", "curvas de nível"], texto: ["texto", "textos"] };
  return [
    e.titulo ? `Gráfico: ${e.titulo}` : "Gráfico",
    Object.entries(cont).map(([t, n]) => `${n} ${NOME[t][n > 1 ? 1 : 0]}`).join(", "),
    e.x && `eixo x: ${e.x}`,
    e.y && `eixo y: ${e.y}`,
    nomes.length > 0 && `nomes: ${nomes.join(", ")}`,
    f.quadros && `animação de ${f.quadros.length} quadros`,
  ].filter(Boolean).join("; ");
}
