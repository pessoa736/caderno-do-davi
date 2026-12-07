"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Circle, Download, Eraser, Grid3x3, Hand, Highlighter, Minus, MoveUpRight, Pencil, Redo2, Rows3, Square, Trash2, Undo2, ZoomIn, ZoomOut, RectangleHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import * as R from "@/lib/rascunho";

type Ferramenta = "caneta" | "marca" | "borracha" | R.TipoForma | "mao";
type Fundo = "quadriculado" | "pautado" | "liso";
type Cores = Record<R.Cor, string> & { fundo: string };

const FERRAMENTAS: [Ferramenta, React.ComponentType<{ className?: string }>, string, string][] = [
  ["caneta", Pencil, "Caneta", "P"],
  ["marca", Highlighter, "Marca-texto", "M"],
  ["borracha", Eraser, "Borracha", "E"],
  ["linha", Minus, "Linha", "L"],
  ["seta", MoveUpRight, "Seta", "A"],
  ["retangulo", Square, "Retângulo", "R"],
  ["elipse", Circle, "Elipse", "O"],
  ["mao", Hand, "Mover o quadro", "H"],
];
const TECLA: Record<string, Ferramenta> = Object.fromEntries(FERRAMENTAS.map(([f, , , t]) => [t.toLowerCase(), f]));
const NOME_COR: [R.Cor, string][] = [
  ["tinta", "Tinta"],
  ["azul", "Azul"],
  ["vermelho", "Vermelho"],
  ["verde", "Verde"],
  ["ocre", "Ocre"],
];
const RAIO_BORRACHA = 10; // px de tela
const LARGURAS = [1.5, 3, 6]; // caneta e formas
const MARCA = [12, 20, 32]; // marca-texto
const FUNDOS: [Fundo, React.ComponentType<{ className?: string }>, string][] = [
  ["quadriculado", Grid3x3, "Fundo quadriculado"],
  ["pautado", Rows3, "Fundo pautado"],
  ["liso", RectangleHorizontal, "Fundo liso"],
];

/** Cores do tema atual, lidas das variáveis CSS: trocar o tema recolore o que já foi desenhado. */
function lerCores(): Cores {
  const s = getComputedStyle(document.documentElement);
  const v = (n: string, alt: string) => s.getPropertyValue(n).trim() || alt;
  const escuro = document.documentElement.classList.contains("dark");
  return { tinta: v("--foreground", "#22201d"), vermelho: v("--red", "#b0372a"), verde: v("--green", "#4e6851"), ocre: v("--hl", "#8f6219"), azul: escuro ? "#8fb3dc" : "#2f5b8f", fundo: v("--background", "#ece3d2") };
}

function pintar(ctx: CanvasRenderingContext2D, el: R.Elemento, cores: Cores) {
  const c = cores[el.cor];
  if (el.tipo === "caneta") {
    // união de círculos (um por ponto) e quadriláteros (um por trecho), todos no mesmo sentido: preenche sem buracos
    ctx.fillStyle = c;
    ctx.beginPath();
    for (const [x, y, p] of el.pts) {
      const r = R.larguraNa(el.largura, p) / 2;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, 2 * Math.PI);
    }
    for (const q of R.quadsDoTraco(el.pts, el.largura)) {
      ctx.moveTo(q[0][0], q[0][1]);
      for (let k = 1; k < 4; k++) ctx.lineTo(q[k][0], q[k][1]);
      ctx.closePath();
    }
    ctx.fill("nonzero");
    return;
  }
  ctx.save();
  ctx.strokeStyle = c;
  ctx.lineWidth = el.largura;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  if (el.tipo === "marca") {
    ctx.globalAlpha = 0.3; // um só stroke(): o traço não escurece onde passa por cima de si mesmo
    ctx.moveTo(el.pts[0][0], el.pts[0][1]);
    if (el.pts.length === 1) ctx.lineTo(el.pts[0][0] + 0.01, el.pts[0][1]);
    for (const [x, y] of el.pts.slice(1)) ctx.lineTo(x, y);
  } else if (!R.ehTraco(el)) {
    const s = R.segmentosDaForma(el);
    ctx.moveTo(s[0][0], s[0][1]);
    for (const [x, y] of s.slice(1)) ctx.lineTo(x, y);
    if (el.tipo === "seta") {
      const [p1, p2] = R.cabeca(el.a, el.b, Math.max(10, 4 * el.largura));
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(el.b[0], el.b[1]);
      ctx.lineTo(p2[0], p2[1]);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/** Linhas do fundo, desenhadas na tela (não no mundo) para ficarem com 1 px em qualquer zoom. */
function pintarFundo(ctx: CanvasRenderingContext2D, w: number, h: number, v: R.Vista, fundo: Fundo, cores: Cores) {
  if (fundo === "liso") return;
  let passo = (fundo === "pautado" ? 32 : 24) * v.z;
  while (passo < 10) passo *= 4;
  const ox = ((v.x % passo) + passo) % passo;
  const oy = ((v.y % passo) + passo) % passo;
  ctx.save();
  ctx.strokeStyle = cores.tinta;
  ctx.globalAlpha = 0.09;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = oy; y < h; y += passo) {
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(w, Math.round(y) + 0.5);
  }
  if (fundo === "quadriculado")
    for (let x = ox; x < w; x += passo) {
      ctx.moveTo(Math.round(x) + 0.5, 0);
      ctx.lineTo(Math.round(x) + 0.5, h);
    }
  ctx.stroke();
  if (fundo === "pautado") {
    // margem, como no caderno
    ctx.strokeStyle = cores.vermelho;
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    const mx = Math.round(v.x + 56 * v.z) + 0.5;
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, h);
    ctx.stroke();
  }
  ctx.restore();
}

type Gesto = { tipo: "pan"; id: number; s0: [number, number]; v0: R.Vista } | { tipo: "pinca"; ids: [number, number]; m0: [number, number]; d0: number; v0: R.Vista };

export default function Quadro({ ativo }: { ativo: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const [hist, setHist] = useState<R.Historia>(R.historiaVazia);
  const [ferr, setFerr] = useState<Ferramenta>("caneta");
  const [cor, setCor] = useState<R.Cor>("tinta");
  const [larg, setLarg] = useState(1);
  const [fundo, setFundo] = useState<Fundo>("quadriculado");
  const [vista, setVista] = useState<R.Vista>({ x: 0, y: 0, z: 1 });
  const [cores, setCores] = useState<Cores | null>(null);
  const [caneta, setCaneta] = useState(false); // já apareceu uma caneta: a partir daí o dedo só move e dá zoom

  // o que os eventos e o desenho leem sem esperar nova renderização
  const histR = useRef(hist);
  const vistaR = useRef(vista);
  const fundoR = useRef(fundo);
  const coresR = useRef(cores);
  const canetaR = useRef(caneta);
  histR.current = hist;
  vistaR.current = vista;
  fundoR.current = fundo;
  coresR.current = cores;
  canetaR.current = caneta;
  const vivo = useRef<R.Elemento | null>(null);
  const apagando = useRef<{ antes: R.Elemento[]; restantes: R.Elemento[]; pos: [number, number] } | null>(null);
  const desenhando = useRef<number | null>(null); // pointerId que está desenhando
  const ponteiros = useRef(new Map<number, { s: [number, number]; tipo: string }>());
  const gesto = useRef<Gesto | null>(null);
  const espaco = useRef(false);
  const sobre = useRef(false);
  const proxId = useRef(1);
  const cache = useRef<HTMLCanvasElement | null>(null);
  const ultimo = useRef<{ lista: R.Elemento[]; v: R.Vista; fundo: Fundo; cores: Cores | null } | null>(null);
  const raf = useRef(0);

  const desenhar = useCallback(() => {
    raf.current = 0;
    const c = canvas.current;
    const cs = coresR.current;
    if (!c || !cs || !c.width || !c.height) return;
    const dpr = window.devicePixelRatio || 1;
    const v = vistaR.current;
    const lista = apagando.current?.restantes ?? histR.current.atual;
    if (!cache.current || cache.current.width !== c.width || cache.current.height !== c.height) {
      cache.current = document.createElement("canvas");
      cache.current.width = c.width;
      cache.current.height = c.height;
      ultimo.current = null;
    }
    const u = ultimo.current;
    if (!u || u.lista !== lista || u.v !== v || u.fundo !== fundoR.current || u.cores !== cs) {
      const k = cache.current.getContext("2d")!;
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.clearRect(0, 0, c.width, c.height);
      k.setTransform(dpr, 0, 0, dpr, 0, 0);
      pintarFundo(k, c.width / dpr, c.height / dpr, v, fundoR.current, cs);
      k.setTransform(dpr * v.z, 0, 0, dpr * v.z, dpr * v.x, dpr * v.y);
      for (const el of lista) pintar(k, el, cs);
      ultimo.current = { lista, v, fundo: fundoR.current, cores: cs };
    }
    const ctx = c.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(cache.current, 0, 0);
    ctx.setTransform(dpr * v.z, 0, 0, dpr * v.z, dpr * v.x, dpr * v.y);
    if (vivo.current) pintar(ctx, vivo.current, cs);
    if (apagando.current) {
      ctx.strokeStyle = cs.tinta;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1 / v.z;
      ctx.beginPath();
      ctx.arc(apagando.current.pos[0], apagando.current.pos[1], RAIO_BORRACHA / v.z, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }, []);
  const pedir = useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame(desenhar);
  }, [desenhar]);

  useEffect(() => pedir(), [hist, vista, fundo, cores, pedir]);

  // cores do tema, relidas quando o tema muda
  useEffect(() => {
    setCores(lerCores());
    const mo = new MutationObserver(() => setCores(lerCores()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  // tamanho do canvas segue a caixa, em pixels reais da tela
  useEffect(() => {
    const el = caixa.current;
    const c = canvas.current;
    if (!el || !c) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
      c.style.width = `${r.width}px`;
      c.style.height = `${r.height}px`;
      ultimo.current = null;
      pedir();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [pedir]);

  const pos = (e: { clientX: number; clientY: number }): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  // roda do mouse e pinça do touchpad (chega como wheel com ctrl); precisa de listener não passivo para impedir a rolagem da página
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const roda = (e: WheelEvent) => {
      e.preventDefault();
      const k = e.deltaMode === 1 ? 16 : 1;
      const s = pos(e);
      if (e.ctrlKey || e.metaKey) setVista((v) => R.zoomEm(v, Math.exp(-e.deltaY * k * 0.01), s[0], s[1]));
      else setVista((v) => ({ ...v, x: v.x - e.deltaX * k, y: v.y - e.deltaY * k }));
    };
    c.addEventListener("wheel", roda, { passive: false });
    return () => c.removeEventListener("wheel", roda);
  }, []);

  const desfaz = useCallback(() => setHist((h) => R.desfazer(h)), []);
  const refaz = useCallback(() => setHist((h) => R.refazer(h)), []);

  // atalhos: só com o quadro aberto e o ponteiro sobre ele (ou o foco dentro dele), para não roubar teclas da página
  useEffect(() => {
    if (!ativo) return;
    const dentro = () => sobre.current || !!caixa.current?.closest("[data-rascunho]")?.contains(document.activeElement);
    const baixo = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (!dentro()) return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === "z" || k === "y")) {
        e.preventDefault();
        if (k === "y" || e.shiftKey) refaz();
        else desfaz();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === " ") {
        e.preventDefault();
        espaco.current = true;
      } else if (TECLA[k]) setFerr(TECLA[k]);
    };
    const cima = (e: KeyboardEvent) => {
      if (e.key === " ") espaco.current = false;
    };
    window.addEventListener("keydown", baixo);
    window.addEventListener("keyup", cima);
    return () => {
      window.removeEventListener("keydown", baixo);
      window.removeEventListener("keyup", cima);
    };
  }, [ativo, desfaz, refaz]);

  const apagarEm = (wx: number, wy: number) => {
    const a = apagando.current!;
    a.pos = [wx, wy];
    const r = RAIO_BORRACHA / vistaR.current.z;
    const fica = a.restantes.filter((el) => !R.encosta(el, wx, wy, r));
    if (fica.length !== a.restantes.length) a.restantes = fica;
  };

  const iniciaPinca = () => {
    const toques = [...ponteiros.current.entries()].filter(([, p]) => p.tipo === "touch").slice(0, 2);
    if (toques.length < 2) return;
    const [[i1, p1], [i2, p2]] = toques;
    gesto.current = { tipo: "pinca", ids: [i1, i2], m0: [(p1.s[0] + p2.s[0]) / 2, (p1.s[1] + p2.s[1]) / 2], d0: Math.hypot(p1.s[0] - p2.s[0], p1.s[1] - p2.s[1]), v0: vistaR.current };
  };

  const cancelaDesenho = () => {
    vivo.current = null;
    apagando.current = null;
    desenhando.current = null;
    pedir();
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = pos(e);
    ponteiros.current.set(e.pointerId, { s, tipo: e.pointerType });
    if (e.pointerType === "pen" && !canetaR.current) {
      canetaR.current = true;
      setCaneta(true);
    }
    const capturar = () => canvas.current?.setPointerCapture(e.pointerId);
    // dedo: com caneta por perto, só move e dá zoom (a palma encostada não risca); dois dedos sempre fazem pinça
    if (e.pointerType === "touch") {
      const nToques = [...ponteiros.current.values()].filter((p) => p.tipo === "touch").length;
      if (nToques >= 2) {
        if (desenhando.current !== null && ponteiros.current.get(desenhando.current)?.tipo === "touch") cancelaDesenho();
        iniciaPinca();
        capturar();
        return;
      }
      if (canetaR.current || ferr === "mao") {
        gesto.current = { tipo: "pan", id: e.pointerId, s0: s, v0: vistaR.current };
        capturar();
        return;
      }
    }
    if (e.pointerType === "mouse" && (e.button === 1 || (e.button === 0 && (espaco.current || ferr === "mao")))) {
      e.preventDefault();
      gesto.current = { tipo: "pan", id: e.pointerId, s0: s, v0: vistaR.current };
      capturar();
      return;
    }
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (desenhando.current !== null) return;
    // ponta de borracha da caneta (botão 5) ou botão lateral apertado: apaga, seja qual for a ferramenta
    let f = ferr;
    if (e.pointerType === "pen" && (e.button === 5 || e.buttons & 32 || e.buttons & 2)) f = "borracha";
    if (f === "mao") {
      gesto.current = { tipo: "pan", id: e.pointerId, s0: s, v0: vistaR.current };
      capturar();
      return;
    }
    capturar();
    desenhando.current = e.pointerId;
    const [wx, wy] = R.paraMundo(vistaR.current, s[0], s[1]);
    const p = e.pointerType === "pen" ? (e.pressure > 0 ? e.pressure : 0.5) : 0.6;
    if (f === "borracha") {
      apagando.current = { antes: histR.current.atual, restantes: histR.current.atual, pos: [wx, wy] };
      apagarEm(wx, wy);
    } else if (f === "caneta" || f === "marca") {
      vivo.current = { id: proxId.current++, tipo: f, cor, largura: f === "marca" ? MARCA[larg] : LARGURAS[larg], pts: [[wx, wy, p]] };
    } else {
      vivo.current = { id: proxId.current++, tipo: f, cor, largura: LARGURAS[larg], a: [wx, wy], b: [wx, wy] };
    }
    pedir();
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = pos(e);
    const pt = ponteiros.current.get(e.pointerId);
    if (pt) pt.s = s;
    const g = gesto.current;
    if (g?.tipo === "pinca" && g.ids.includes(e.pointerId)) {
      const a = ponteiros.current.get(g.ids[0]);
      const b = ponteiros.current.get(g.ids[1]);
      if (a && b) setVista(R.pinca(g.v0, g.m0, g.d0, [(a.s[0] + b.s[0]) / 2, (a.s[1] + b.s[1]) / 2], Math.hypot(a.s[0] - b.s[0], a.s[1] - b.s[1])));
      return;
    }
    if (g?.tipo === "pan" && g.id === e.pointerId) {
      setVista({ ...g.v0, x: g.v0.x + s[0] - g.s0[0], y: g.v0.y + s[1] - g.s0[1] });
      return;
    }
    if (e.pointerId !== desenhando.current) return;
    const v = vistaR.current;
    // eventos agrupados: a caneta manda muito mais pontos do que quadros de tela; sem eles a curva sai poligonal
    const evs = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const ev of evs.length ? evs : [e.nativeEvent]) {
      const [wx, wy] = R.paraMundo(v, ...pos(ev));
      if (apagando.current) {
        apagarEm(wx, wy);
        continue;
      }
      const el = vivo.current;
      if (!el) continue;
      if (R.ehTraco(el)) {
        const ult = el.pts[el.pts.length - 1];
        if (Math.hypot(wx - ult[0], wy - ult[1]) < 0.75 / v.z) continue;
        const bruta = ev.pointerType === "pen" ? (ev.pressure > 0 ? ev.pressure : ult[2]) : 0.6;
        el.pts.push([wx, wy, 0.4 * ult[2] + 0.6 * bruta]); // pressão suavizada: o sensor oscila
      } else {
        let [bx, by] = [wx, wy];
        if (ev.shiftKey) {
          const dx = bx - el.a[0];
          const dy = by - el.a[1];
          if (el.tipo === "linha" || el.tipo === "seta") {
            // trava em múltiplos de 45°
            const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
            const L = Math.hypot(dx, dy);
            [bx, by] = [el.a[0] + L * Math.cos(ang), el.a[1] + L * Math.sin(ang)];
          } else {
            const m = Math.max(Math.abs(dx), Math.abs(dy));
            [bx, by] = [el.a[0] + Math.sign(dx || 1) * m, el.a[1] + Math.sign(dy || 1) * m];
          }
        }
        el.b = [bx, by];
      }
    }
    pedir();
  };

  const up = (e: React.PointerEvent<HTMLCanvasElement>, cancelou = false) => {
    ponteiros.current.delete(e.pointerId);
    const g = gesto.current;
    if (g && (g.tipo === "pan" ? g.id === e.pointerId : g.ids.includes(e.pointerId))) gesto.current = null;
    if (e.pointerId !== desenhando.current) return;
    desenhando.current = null;
    const a = apagando.current;
    if (a) {
      apagando.current = null;
      if (!cancelou && a.restantes.length !== a.antes.length) setHist((h) => R.fazer(h, a.restantes));
      else pedir();
      return;
    }
    const el = vivo.current;
    vivo.current = null;
    if (!el || cancelou) return pedir();
    const vazio = !R.ehTraco(el) && Math.hypot(el.b[0] - el.a[0], el.b[1] - el.a[1]) < 2 / vistaR.current.z;
    if (vazio) return pedir();
    setHist((h) => R.fazer(h, [...h.atual, el]));
  };

  const exportar = () => {
    const cs = coresR.current;
    const els = histR.current.atual;
    if (!cs) return;
    const c = canvas.current!;
    const dpr = window.devicePixelRatio || 1;
    const v = vistaR.current;
    const tela = { x0: -v.x / v.z, y0: -v.y / v.z, x1: (c.width / dpr - v.x) / v.z, y1: (c.height / dpr - v.y) / v.z };
    const b = R.caixa(els, 24) ?? tela;
    const esc = Math.min(2, 8000 / Math.max(b.x1 - b.x0, b.y1 - b.y0));
    const out = document.createElement("canvas");
    out.width = Math.ceil((b.x1 - b.x0) * esc);
    out.height = Math.ceil((b.y1 - b.y0) * esc);
    const k = out.getContext("2d")!;
    k.fillStyle = cs.fundo;
    k.fillRect(0, 0, out.width, out.height);
    const vo = { x: -b.x0 * esc, y: -b.y0 * esc, z: esc };
    pintarFundo(k, out.width, out.height, vo, fundo, cs);
    k.setTransform(esc, 0, 0, esc, vo.x, vo.y);
    for (const el of els) pintar(k, el, cs);
    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "rascunho.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    }, "image/png");
  };

  const zoomBotao = (f: number) => {
    const c = canvas.current!;
    const r = c.getBoundingClientRect();
    setVista((v) => R.zoomEm(v, f, r.width / 2, r.height / 2));
  };

  const fi = FUNDOS.findIndex(([f]) => f === fundo);
  const [, IconeFundo, nomeFundo] = FUNDOS[fi];
  const botao = "inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-transparent hover:bg-accent disabled:pointer-events-none disabled:opacity-35";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div role="toolbar" aria-label="Ferramentas do rascunho" className="flex flex-wrap items-center gap-0.5 border-b px-1.5 py-1">
        {FERRAMENTAS.map(([f, Icone, nome, tecla]) => (
          <button key={f} type="button" title={`${nome} (${tecla})`} aria-label={nome} aria-pressed={ferr === f} onClick={() => setFerr(f)} className={cn(botao, ferr === f && "border-foreground/40 bg-accent")}>
            <Icone className="size-4" />
          </button>
        ))}
        <span className="mx-1 h-6 w-px bg-border" aria-hidden />
        {NOME_COR.map(([c, nome]) => (
          <button key={c} type="button" title={nome} aria-label={`Cor ${nome.toLowerCase()}`} aria-pressed={cor === c} onClick={() => setCor(c)} className={cn(botao, "size-8")}>
            <span className={cn("size-5 rounded-full border", cor === c && "ring-2 ring-foreground/60 ring-offset-1 ring-offset-background")} style={{ backgroundColor: cores?.[c] }} />
          </button>
        ))}
        <span className="mx-1 h-6 w-px bg-border" aria-hidden />
        {LARGURAS.map((w, i) => (
          <button key={w} type="button" title={["Fino", "Médio", "Grosso"][i]} aria-label={`Traço ${["fino", "médio", "grosso"][i]}`} aria-pressed={larg === i} onClick={() => setLarg(i)} className={cn(botao, "size-8", larg === i && "border-foreground/40 bg-accent")}>
            <span className="rounded-full bg-foreground" style={{ width: 2 + w * 1.4, height: 2 + w * 1.4 }} />
          </button>
        ))}
        <button type="button" title={`${nomeFundo} (clique para trocar)`} aria-label={nomeFundo} onClick={() => setFundo(FUNDOS[(fi + 1) % FUNDOS.length][0])} className={botao}>
          <IconeFundo className="size-4" />
        </button>
        <span className="mx-1 h-6 w-px bg-border" aria-hidden />
        <button type="button" title="Desfazer (Ctrl+Z)" aria-label="Desfazer" disabled={!hist.antes.length} onClick={desfaz} className={botao}>
          <Undo2 className="size-4" />
        </button>
        <button type="button" title="Refazer (Ctrl+Shift+Z)" aria-label="Refazer" disabled={!hist.depois.length} onClick={refaz} className={botao}>
          <Redo2 className="size-4" />
        </button>
        <button type="button" title="Limpar tudo (dá para desfazer)" aria-label="Limpar tudo" disabled={!hist.atual.length} onClick={() => setHist((h) => R.fazer(h, []))} className={botao}>
          <Trash2 className="size-4" />
        </button>
        <button type="button" title="Baixar como imagem PNG" aria-label="Baixar PNG" onClick={exportar} className={botao}>
          <Download className="size-4" />
        </button>
        <span className="mx-1 h-6 w-px bg-border" aria-hidden />
        <button type="button" title="Afastar" aria-label="Afastar" onClick={() => zoomBotao(1 / 1.25)} className={cn(botao, "max-sm:hidden")}>
          <ZoomOut className="size-4" />
        </button>
        <button type="button" title="Voltar a 100 %" aria-label="Zoom 100 %" onClick={() => setVista({ x: 0, y: 0, z: 1 })} className="h-9 min-w-12 rounded-md px-1 font-mono text-xs hover:bg-accent">
          {Math.round(vista.z * 100)}%
        </button>
        <button type="button" title="Aproximar" aria-label="Aproximar" onClick={() => zoomBotao(1.25)} className={cn(botao, "max-sm:hidden")}>
          <ZoomIn className="size-4" />
        </button>
      </div>
      <div ref={caixa} className="relative min-h-0 flex-1 overflow-hidden" data-elementos={hist.atual.length} data-vista={`${Math.round(vista.x)},${Math.round(vista.y)},${vista.z.toFixed(3)}`}>
        <canvas
          ref={canvas}
          aria-label="Quadro de rascunho: desenhe com a caneta, o mouse ou o dedo"
          role="img"
          className={cn("absolute inset-0 touch-none select-none", ferr === "mao" ? "cursor-grab" : ferr === "borracha" ? "cursor-cell" : "cursor-crosshair")}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={(e) => up(e)}
          onPointerCancel={(e) => up(e, true)}
          onPointerEnter={() => (sobre.current = true)}
          onPointerLeave={() => (sobre.current = false)}
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>
      <p className="border-t px-2 py-1 text-[11px] leading-snug text-muted-foreground">
        {caneta ? "Caneta detectada: ela desenha e o dedo só move (dois dedos: zoom), então a palma pode encostar." : "Caneta, mouse ou dedo desenham; dois dedos movem e dão zoom."} Roda do mouse move; Ctrl + roda dá zoom; espaço + arrastar move. A ponta de borracha da caneta apaga.
      </p>
    </div>
  );
}
