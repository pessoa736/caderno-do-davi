"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Info } from "@/components/ui/info";
import { cn } from "@/lib/utils";
import { arvore, cadeia, codigosDe, posicoes, satisfaz, type Grade } from "@/lib/grade";
import type { Marca } from "@/lib/grade-store";
import { larguraTexto, quebrar } from "@/lib/largura-texto";
import { jaPode } from "@/lib/grade-resumo";
import { Detalhe, MarcaBotoes } from "./comum";

const W = 156;
const H = 46;
const GX = 44;
const GY = 12;
const PAD = 8;

const KMIN = 0.25;
const KMAX = 2;

type Vista = { x: number; y: number; k: number };
const limita = (k: number) => Math.min(KMAX, Math.max(KMIN, k));

const LETRA = 11; // tamanho do nome no quadro da matéria

/** O nome em até duas linhas que cabem no quadro, medidas pela largura das letras da fonte. A segunda termina em "…" se sobrar texto. */
function duasLinhas(nome: string): [string, string] {
  const max = W - 14;
  const cabe = (s: string) => larguraTexto(s, LETRA) * 1.03 <= max; // peso 500 é um pouco mais largo que o 400 da tabela
  const corta = (s: string) => {
    if (cabe(s)) return s;
    let n = s.length;
    while (n > 1 && !cabe(s.slice(0, n).trimEnd() + "…")) n--;
    return s.slice(0, n).trimEnd() + "…";
  };
  const [a = "", ...resto] = quebrar(nome, max / 1.03, LETRA);
  return [corta(a), corta(resto.join(" "))];
}

export function Arvore({ g, marcas }: { g: Grade; marcas: Record<string, Marca> }) {
  const [todas, setTodas] = useState(false);
  const [sel, setSel] = useState<string | null>(null);

  // o que aparece: obrigatórias, optativas marcadas e os pré/correquisitos delas que estão na grade;
  // com "todas", entra também toda optativa que tem requisito ou libera algo
  const codigos = useMemo(() => {
    const s = new Set<string>();
    for (const it of g.itens.values()) {
      if (it.obrigatoria || marcas[it.code]) s.add(it.code);
      else if (todas && (it.pre || it.co || g.libera.has(it.code))) s.add(it.code);
    }
    for (let mudou = true; mudou; ) {
      mudou = false;
      for (const c of [...s])
        for (const d of [...codigosDe(g.itens.get(c)!.pre), ...codigosDe(g.itens.get(c)!.co)])
          if (g.itens.has(d) && !s.has(d)) s.add(d), (mudou = true);
    }
    return [...s];
  }, [g, marcas, todas]);

  const nos = useMemo(() => arvore(g, codigos), [g, codigos]);
  const pos = useMemo(
    () => posicoes(nos, (c) => `${String(g.itens.get(c)!.nivel ?? 9).padStart(2, "0")}${g.itens.get(c)!.obrigatoria ? 0 : 1}${c}`),
    [nos, g],
  );
  const sel2 = sel && pos.has(sel) ? sel : null;
  const destaque = useMemo(() => (sel2 ? cadeia(nos, sel2) : null), [nos, sel2]);

  const ncol = Math.max(0, ...nos.map((n) => n.camada)) + 1;
  const nlin = Math.max(0, ...[...pos.values()].map((p) => p.lin)) + 1;
  const x = (col: number) => PAD + col * (W + GX);
  const y = (lin: number) => PAD + lin * (H + GY);
  const largura = PAD * 2 + ncol * W + (ncol - 1) * GX;
  const altura = PAD * 2 + nlin * H + (nlin - 1) * GY;

  // ---- vista: o SVG tem o tamanho da caixa e a árvore se move dentro dele (arrastar, pinça, roda, botões).
  // Antes o SVG tinha o tamanho da árvore inteira; com muitas matérias passava de milhares de pixels e o
  // navegador do celular deixava pedaços sem desenhar. Agora só entra no DOM o que está perto da vista.
  const caixa = useRef<HTMLDivElement>(null);
  const camada = useRef<SVGGElement>(null);
  const [tam, setTam] = useState({ w: 0, h: 0 });
  const [vista, setVista] = useState<Vista | null>(null);
  const vistaRef = useRef<Vista | null>(null);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setTam({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const prende = useCallback(
    (v: Vista): Vista => {
      const k = limita(v.k);
      const folga = 48;
      const lim = (p: number, conteudo: number, tela: number) =>
        conteudo <= tela - 2 * folga ? Math.min(tela - folga - conteudo, Math.max(folga, p)) : Math.min(folga, Math.max(tela - folga - conteudo, p));
      return { k, x: lim(v.x, largura * k, tam.w), y: lim(v.y, altura * k, tam.h) };
    },
    [largura, altura, tam],
  );

  const inicial = useCallback((): Vista => {
    // começa legível (no celular cabem umas 2 colunas); "Ver tudo" mostra a árvore inteira
    const k = Math.min(1, Math.max(0.7, tam.w / largura));
    return { k, x: Math.max(0, (tam.w - largura * k) / 2), y: 0 };
  }, [tam.w, largura]);

  // volta ao começo quando troca a estrutura ou o "todas as optativas"; senão só mantém dentro dos limites
  const chaveVista = `${g.estrutura.id}|${todas}`;
  const ultimaChave = useRef("");
  useEffect(() => {
    if (!tam.w) return;
    const v = ultimaChave.current !== chaveVista || !vistaRef.current ? inicial() : prende(vistaRef.current);
    ultimaChave.current = chaveVista;
    vistaRef.current = v;
    setVista(v);
  }, [chaveVista, tam.w, tam.h, inicial, prende]);

  const aplica = (v: Vista) => {
    vistaRef.current = v;
    camada.current?.setAttribute("transform", `translate(${v.x},${v.y}) scale(${v.k})`);
  };
  const confirma = () => vistaRef.current && setVista({ ...vistaRef.current });
  const zoomEm = (v: Vista, fator: number, px: number, py: number): Vista => {
    const k = limita(v.k * fator);
    const wx = (px - v.x) / v.k;
    const wy = (py - v.y) / v.k;
    return prende({ k, x: px - wx * k, y: py - wy * k });
  };

  // gestos: 1 dedo move, 2 dedos dão zoom; um toque que não se moveu continua sendo toque na matéria
  const dedos = useRef(new Map<number, { x: number; y: number }>());
  const gesto = useRef<{ v: Vista; a: { x: number; y: number }; d?: number; moveu: boolean }>({ v: { x: 0, y: 0, k: 1 }, a: { x: 0, y: 0 }, moveu: false });
  const ponto = (e: React.PointerEvent) => {
    const r = caixa.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const recomeca = (moveu: boolean) => {
    const ps = [...dedos.current.values()];
    const a = ps.length === 2 ? { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 } : ps[0];
    const d = ps.length === 2 ? Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) : undefined;
    gesto.current = { v: vistaRef.current!, a, d, moveu };
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (!vistaRef.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    if (dedos.current.size === 0) gesto.current.moveu = false;
    dedos.current.set(e.pointerId, ponto(e));
    recomeca(gesto.current.moveu || dedos.current.size > 1);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dedos.current.has(e.pointerId)) return;
    dedos.current.set(e.pointerId, ponto(e));
    const ps = [...dedos.current.values()];
    const { v, a, d } = gesto.current;
    if (ps.length >= 2 && d) {
      const m = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
      const k = limita((v.k * Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y)) / d);
      const wx = (a.x - v.x) / v.k;
      const wy = (a.y - v.y) / v.k;
      aplica(prende({ k, x: m.x - wx * k, y: m.y - wy * k }));
      gesto.current.moveu = true;
    } else {
      const dx = ps[0].x - a.x;
      const dy = ps[0].y - a.y;
      if (!gesto.current.moveu && Math.hypot(dx, dy) < 6) return;
      if (!gesto.current.moveu) caixa.current?.setPointerCapture(e.pointerId);
      gesto.current.moveu = true;
      aplica(prende({ k: v.k, x: v.x + dx, y: v.y + dy }));
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!dedos.current.delete(e.pointerId)) return;
    if (dedos.current.size) recomeca(true);
    else if (gesto.current.moveu) confirma();
  };
  // roda do mouse ou pinça do touchpad: zoom no ponteiro (precisa de passive: false para não rolar a página)
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const roda = (e: WheelEvent) => {
      if (!vistaRef.current) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      aplica(zoomEm(vistaRef.current, Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top));
      clearTimeout(t);
      t = setTimeout(confirma, 120);
    };
    el.addEventListener("wheel", roda, { passive: false });
    return () => (el.removeEventListener("wheel", roda), clearTimeout(t));
  });
  const botaoZoom = (fator: number) => vista && (aplica(zoomEm(vista, fator, tam.w / 2, tam.h / 2)), confirma());
  const verTudo = () => {
    const k = limita(Math.min(tam.w / largura, tam.h / altura));
    aplica(prende({ k, x: (tam.w - largura * k) / 2, y: (tam.h - altura * k) / 2 }));
    confirma();
  };
  const centraliza = (c: string) => {
    const p = pos.get(c);
    if (!p || !vista) return;
    const k = Math.max(vista.k, 0.8);
    aplica(prende({ k, x: tam.w / 2 - (x(p.col) + W / 2) * k, y: tam.h / 2 - (y(p.lin) + H / 2) * k }));
    confirma();
  };

  // o que está na vista, com uma tela de folga para cada lado (mover um pouco não mostra buraco)
  const janela = vista && tam.w
    ? { x0: (-vista.x - tam.w) / vista.k, y0: (-vista.y - tam.h) / vista.k, x1: (2 * tam.w - vista.x) / vista.k, y1: (2 * tam.h - vista.y) / vista.k }
    : null;
  const dentro = (ax: number, ay: number, bx: number, by: number) => !!janela && bx >= janela.x0 && ax <= janela.x1 && by >= janela.y0 && ay <= janela.y1;
  const noVisivel = (c: string) => {
    const p = pos.get(c)!;
    return dentro(x(p.col), y(p.lin), x(p.col) + W, y(p.lin) + H);
  };

  const feito = (c: string) => marcas[c] === "feita";
  const liberada = (c: string) => !feito(c) && satisfaz(g.itens.get(c)!.pre, feito);
  const podem = useMemo(() => jaPode(g, marcas, false), [g, marcas]);
  const aceso = (c: string) => !destaque || c === sel2 || destaque.antes.has(c) || destaque.depois.has(c);

  const arestas: { de: string; para: string; co: boolean }[] = [];
  for (const n of nos) {
    for (const d of n.deps) arestas.push({ de: d, para: n.code, co: false });
    for (const d of n.cos) arestas.push({ de: d, para: n.code, co: true });
  }

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-1 text-sm text-muted-foreground">
        Toque numa matéria para ver o que ela precisa e o que libera.
        <Info titulo="Como ler a árvore">
          <p>A primeira coluna são as matérias sem pré-requisito; cada coluna seguinte precisa de alguma da anterior.</p>
          <p>Seta cheia é pré-requisito, tracejada é correquisito. Contorno cheio é obrigatória, tracejado é optativa.</p>
          <p>Arraste para mover; use dois dedos, ou a roda do mouse, para aproximar e afastar.</p>
        </Info>
      </p>
      {podem.length > 0 && (
        <div className="space-y-1.5" data-ja-posso>
          <h2 className="text-sm font-semibold">Você já pode pagar</h2>
          <div className="flex flex-wrap gap-1.5">
            {podem.map((it) => (
              <button
                key={it.code}
                type="button"
                aria-pressed={it.code === sel2}
                data-pode={it.code}
                onClick={() => {
                  setSel(it.code);
                  centraliza(it.code);
                }}
                className={cn("min-h-9 rounded-full border-2 px-3 text-left text-xs leading-tight pointer-coarse:min-h-11", it.code === sel2 ? "border-[var(--red)]" : "border-foreground/60 hover:bg-accent")}
              >
                {it.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-sm border border-[var(--green)] bg-[var(--green)]/30" /> já paguei
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-sm border border-[var(--cursando)] bg-[var(--cursando)]/30" /> estou pagando
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-sm border-2 border-foreground" /> já posso pagar
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-sm border border-[var(--hl)] bg-[var(--hl)]/25" /> optativa que quero
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-sm border border-border bg-card" /> ainda bloqueada
        </span>
      </div>
      {/* os botões ficam fora do desenho: em cima dele, cobriam as matérias do canto */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" aria-label="Afastar" onClick={() => botaoZoom(1 / 1.3)} className="size-11 rounded-md border text-lg leading-none hover:bg-accent">
          −
        </button>
        <button type="button" aria-label="Aproximar" onClick={() => botaoZoom(1.3)} className="size-11 rounded-md border text-lg leading-none hover:bg-accent">
          +
        </button>
        <button type="button" onClick={verTudo} className="h-11 rounded-md border px-3 text-sm hover:bg-accent" data-acao="ver-tudo">
          Ver tudo
        </button>
        <label className="ml-auto flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={todas} onChange={(e) => setTodas(e.target.checked)} className="size-4" />
          todas as optativas com requisito
        </label>
      </div>

      <div
        ref={caixa}
        className="relative h-[65vh] min-h-[380px] touch-none select-none overflow-hidden overscroll-contain rounded-lg border bg-card/40"
        data-arvore
        data-nos={nos.length}
        data-todos={nos.map((n) => n.code).join(" ")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={(e) => {
          if (gesto.current.moveu) e.stopPropagation();
        }}
      >
        <svg
          width="100%"
          height="100%"
          role="group"
          aria-label={`Árvore de pré-requisitos com ${nos.length} matérias em ${ncol} colunas`}
          className="block"
        >
          <defs>
            <marker id="seta" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L8,4 L0,8 z" fill="currentColor" />
            </marker>
          </defs>
          <g ref={camada} transform={vista ? `translate(${vista.x},${vista.y}) scale(${vista.k})` : undefined} visibility={vista ? undefined : "hidden"}>
          <g className="text-muted-foreground">
            {arestas.map(({ de, para, co }) => {
              const a = pos.get(de)!;
              const b = pos.get(para)!;
              if (!dentro(x(Math.min(a.col, b.col)), y(Math.min(a.lin, b.lin)), x(Math.max(a.col, b.col)) + W + GX, y(Math.max(a.lin, b.lin)) + H)) return null;
              const on = !destaque || ((de === sel2 || destaque.antes.has(de)) && (para === sel2 || destaque.antes.has(para))) || ((de === sel2 || destaque.depois.has(de)) && (para === sel2 || destaque.depois.has(para)));
              let d: string;
              if (a.col === b.col) {
                // correquisito na mesma coluna: arco pela direita
                const x1 = x(a.col) + W;
                const y1 = y(a.lin) + H / 2;
                const y2 = y(b.lin) + H / 2;
                d = `M${x1},${y1} C${x1 + GX * 0.8},${y1} ${x1 + GX * 0.8},${y2} ${x1},${y2}`;
              } else {
                const x1 = x(a.col) + W;
                const y1 = y(a.lin) + H / 2;
                const x2 = x(b.col);
                const y2 = y(b.lin) + H / 2;
                const m = (x1 + x2) / 2;
                d = `M${x1},${y1} C${m},${y1} ${m},${y2} ${x2 - 1},${y2}`;
              }
              return (
                <path
                  key={`${de}>${para}${co ? "c" : ""}`}
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={on && destaque ? 2 : 1.2}
                  strokeDasharray={co ? "5 4" : undefined}
                  markerEnd="url(#seta)"
                  opacity={on ? (destaque ? 1 : 0.55) : 0.1}
                  className={on && destaque ? "text-foreground" : undefined}
                />
              );
            })}
          </g>
          {nos.map((n) => {
            if (!noVisivel(n.code) && n.code !== sel2) return null;
            const p = pos.get(n.code)!;
            const it = g.itens.get(n.code)!;
            const [l1, l2] = duasLinhas(it.name);
            const m = marcas[n.code];
            const cor = m === "feita" ? "var(--green)" : m === "cursando" ? "var(--cursando)" : m === "quero" ? "var(--hl)" : null;
            const fill = cor ? `color-mix(in oklab, ${cor} ${m === "quero" ? 22 : 28}%, var(--card))` : "var(--card)";
            const stroke = cor ?? (liberada(n.code) ? "var(--foreground)" : "var(--border)");
            const sw = liberada(n.code) && !m ? 2 : n.code === sel2 ? 2.5 : 1;
            const estado = m === "feita" ? ", paga" : m === "cursando" ? ", estou pagando" : m === "quero" ? ", quero pagar" : liberada(n.code) ? ", já posso pagar" : "";
            return (
              <g
                key={n.code}
                transform={`translate(${x(p.col)},${y(p.lin)})`}
                opacity={aceso(n.code) ? 1 : 0.25}
                onClick={() => setSel((s) => (s === n.code ? null : n.code))}
                role="button"
                tabIndex={0}
                aria-label={`${n.code} · ${it.ch} h${it.nivel ? ` · ${it.nivel}º` : ""} ${it.name}${estado}`}
                aria-pressed={n.code === sel2}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSel((s) => (s === n.code ? null : n.code))}
                data-no={n.code}
                className="cursor-pointer outline-none"
              >
                <rect width={W} height={H} rx={5} fill={fill} stroke={n.code === sel2 ? "var(--red)" : stroke} strokeWidth={sw} strokeDasharray={it.obrigatoria ? undefined : "4 3"} />
                <text x={7} y={13} fontSize={10} className="fill-muted-foreground font-mono">
                  {n.code} · {it.ch} h{it.nivel ? ` · ${it.nivel}º` : ""}
                </text>
                <text x={7} y={27} fontSize={LETRA} className="fill-foreground" fontWeight={500}>
                  {l1}
                </text>
                {l2 && (
                  <text x={7} y={40} fontSize={LETRA} className="fill-foreground" fontWeight={500}>
                    {l2}
                  </text>
                )}
              </g>
            );
          })}
          </g>
        </svg>
      </div>
      <p className="text-xs text-muted-foreground">
        {nos.length} matérias
      </p>

      {sel2 && (
        <section className="space-y-3 rounded-lg border bg-card p-3" aria-live="polite" data-selecionada={sel2}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold leading-snug">{g.itens.get(sel2)!.name}</h3>
              <p className="font-mono text-xs text-muted-foreground">
                {sel2} · {g.itens.get(sel2)!.ch} h · precisa de {destaque!.antes.size} · libera {destaque!.depois.size}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <MarcaBotoes item={g.itens.get(sel2)!} marca={marcas[sel2]} />
              <button type="button" onClick={() => centraliza(sel2)} className="text-xs underline underline-offset-2">
                mostrar na árvore
              </button>
            </div>
          </div>
          <Detalhe g={g} code={sel2} marcas={marcas} />
        </section>
      )}
    </div>
  );
}
