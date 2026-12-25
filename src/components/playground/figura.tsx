"use client";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ImageDown, Pause, Play } from "lucide-react";
import { Arrow } from "@/components/sims/controls";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { IdxSvg, Idx } from "@/lib/idx";
import type { EixosFigura, FiguraLua, ItemFigura } from "@/lib/lua-harness";
import { descreve, ehFuncao, escala, LETRA, maisPerto, marcas, numero, numerosDe, series, TITULO, type Escala, type Marca } from "@/lib/ect-figura";
import { mandarImagem, svgParaPng } from "@/lib/svg-png";

// Desenha uma figura do ect.plot. As cores vêm de variáveis do tema, em estilo direto (e não em classes),
// para o mesmo SVG servir na página e na imagem que a pessoa salva.
const COR: Record<string, string> = {
  tinta: "var(--foreground)",
  cinza: "var(--muted-foreground)",
  vermelho: "var(--g-vermelho)",
  azul: "var(--g-azul)",
  ocre: "var(--g-ocre)",
  verde: "var(--g-verde)",
};
const FUNDO = "var(--card)";
const HALO = { stroke: FUNDO, strokeWidth: 3.5, strokeLinejoin: "round", paintOrder: "stroke" } as const;

function Desenhada({ m, id }: { m: Marca; id: string }) {
  const cor = COR[m.t === "casas" ? m.cor : m.cor] ?? COR.tinta;
  switch (m.t) {
    case "linha":
      return <path d={m.d} fill="none" stroke={cor} strokeWidth={m.cor === "cinza" ? 1.4 : 2} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={m.tracejada ? "6 4" : undefined} />;
    case "area":
      return (
        <g>
          {m.opaco ? (
            // a borda da mesma cor fecha a fresta entre duas faces vizinhas
            <path d={m.d} style={{ fill: `color-mix(in oklab, ${cor} 45%, ${FUNDO})`, stroke: m.liso ? `color-mix(in oklab, ${cor} 45%, ${FUNDO})` : cor }} strokeWidth={m.liso ? 0.8 : 1.6} strokeLinejoin="round" />
          ) : (
            <path d={m.d} fill={cor} fillOpacity={m.hachura ? 0.1 : 0.18} stroke={m.liso ? "none" : cor} strokeWidth={1.6} strokeLinejoin="round" />
          )}
          {m.hachura && <path d={m.d} fill={`url(#${id}-${m.cor})`} />}
        </g>
      );
    case "pontos":
      return (
        <g fill={m.vazio ? FUNDO : cor} stroke={m.vazio ? cor : FUNDO} strokeWidth={m.vazio ? 1.8 : m.pts.length > 150 ? 0 : 1.5}>
          {m.pts.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={m.pts.length > 150 ? 2 : 4} />
          ))}
        </g>
      );
    case "barra":
      return <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={Math.min(3, m.w / 2, m.h / 2)} fill={cor} />;
    case "seta":
      return (
        <g style={{ color: cor }}>
          <Arrow x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} w={2.2} head={9} />
        </g>
      );
    case "casas":
      return <path d={m.d} fill={cor} fillOpacity={0.05 + 0.9 * m.forca} shapeRendering={m.colado ? "crispEdges" : undefined} />;
    case "texto":
      return (
        <g>
          {m.caixa && <rect x={m.caixa.x} y={m.caixa.y} width={m.caixa.w} height={m.caixa.h} rx={6} fill={FUNDO} stroke={cor} strokeWidth={1.4} />}
          <text x={m.x} y={m.y} textAnchor={m.ancora} fontSize={12} fontWeight={m.caixa ? 600 : 500} fill={m.negativo ? FUNDO : m.cor === "tinta" || m.caixa ? COR.tinta : cor} {...(m.caixa || m.negativo ? {} : HALO)}>
            <IdxSvg texto={m.s} px={12} />
          </text>
        </g>
      );
  }
}

function Eixos({ e }: { e: Escala }) {
  const { q } = e;
  const grade = !e.noAlto && !e.eixos.esconder;
  const texto = { fontSize: LETRA, fill: COR.cinza } as const;
  return (
    <>
      {grade && (
        <g stroke="var(--border)" strokeWidth={1}>
          {!e.deitadas && e.marcosY.map((m, i) => <line key={`y${i}`} x1={q.x} x2={q.x + q.w} y1={m.px} y2={m.px} />)}
          {!e.nBarras && e.marcosX.map((m, i) => <line key={`x${i}`} y1={q.y} y2={q.y + q.h} x1={m.px} x2={m.px} />)}
        </g>
      )}
      {grade && (
        <g stroke={COR.tinta} strokeOpacity={0.55} strokeWidth={1.2}>
          {e.zeroY !== undefined && <line x1={q.x} x2={q.x + q.w} y1={e.zeroY} y2={e.zeroY} />}
          {e.zeroX !== undefined && <line y1={q.y} y2={q.y + q.h} x1={e.zeroX} x2={e.zeroX} />}
        </g>
      )}
      <g {...texto}>
        {e.marcosY.map((m, i) => (
          <text key={i} x={q.x - 6} y={m.px + 4} textAnchor="end">
            <IdxSvg texto={m.s} px={LETRA} />
          </text>
        ))}
        {e.marcosX.map((m, i) =>
          e.noAlto ? (
            <text key={i} textAnchor={e.inclinadas ? "start" : "middle"} transform={`translate(${m.px + (e.inclinadas ? 3 : 0)} ${q.y - 6})${e.inclinadas ? " rotate(-45)" : ""}`}>
              <IdxSvg texto={m.s} px={LETRA} />
            </text>
          ) : (
            <text key={i} x={m.tx ?? m.px} y={q.y + q.h + 15} textAnchor="middle">
              <IdxSvg texto={m.s} px={LETRA} />
            </text>
          ),
        )}
        {e.rotuloX && (
          <text x={e.deitadas ? e.rotuloX.px : e.rotuloX.px} y={e.rotuloX.y} textAnchor={e.deitadas ? "start" : "end"} fill={COR.tinta}>
            <IdxSvg texto={e.rotuloX.s} px={LETRA} />
          </text>
        )}
        {e.rotuloY && (
          <text x={e.rotuloY.px} y={e.rotuloY.y} fill={COR.tinta}>
            <IdxSvg texto={e.rotuloY.s} px={LETRA} />
          </text>
        )}
      </g>
    </>
  );
}

function Cabeca({ e }: { e: Escala }) {
  return (
    <>
      {e.titulo.map((l, i) => (
        <text key={i} x={4} y={l.px} fontSize={TITULO} fontWeight={600} fill={COR.tinta}>
          <IdxSvg texto={l.s} px={TITULO} />
        </text>
      ))}
      {e.legenda.map((l, i) => (
        <g key={i} fontSize={LETRA + 1} fill={COR.tinta}>
          {l.t === "linha" ? (
            <line x1={l.x} x2={l.x + 16} y1={l.y - 4} y2={l.y - 4} stroke={COR[l.cor]} strokeWidth={2.4} strokeDasharray={l.tracejada ? "5 3" : undefined} />
          ) : l.t === "pontos" ? (
            <circle cx={l.x + 8} cy={l.y - 4} r={4} fill={l.vazio ? FUNDO : COR[l.cor]} stroke={COR[l.cor]} strokeWidth={l.vazio ? 1.8 : 0} />
          ) : (
            <rect x={l.x + 2} y={l.y - 10} width={12} height={12} rx={2} fill={COR[l.cor]} />
          )}
          <text x={l.x + 21} y={l.y}>
            <IdxSvg texto={l.s} px={LETRA + 1} />
          </text>
        </g>
      ))}
    </>
  );
}

interface Leitura {
  px: number;
  titulo?: string;
  linhas: { cor: string; nome: string; valor: string; px?: number; py?: number }[];
}

/** O que há no lugar apontado: o y de cada linha naquele x, o ponto mais perto, ou a casa do mapa. */
function ler(itens: ItemFigura[], e: Escala, px: number, py: number): Leitura | null {
  const ss = series(itens, e.eixos).filter((s) => s.x.length > 1);
  const nomeX = e.eixos.x ?? "x";
  if (ehFuncao(ss, e.eixos)) {
    const alvo = e.deX(Math.max(e.q.x, Math.min(e.q.x + e.q.w, px)));
    const xs = ss.map((s) => s.x[maisPerto(s.x, alvo)]);
    const X = xs.reduce((m, x) => (Math.abs(x - alvo) < Math.abs(m - alvo) ? x : m));
    const linhas = ss.flatMap((s) => {
      const k = maisPerto(s.x, X);
      if (Math.abs(e.px(s.x[k]) - e.px(X)) > 12) return []; // a linha não chega até aqui
      return [{ cor: s.cor, nome: s.nome, valor: numero(s.y[k]), px: e.px(s.x[k]), py: e.py(s.y[k]) }];
    });
    return { px: e.px(X), titulo: `${nomeX} = ${numero(X)}`, linhas };
  }
  let melhor: { d: number; l: Leitura } | null = null;
  for (const s of series(itens, e.eixos)) {
    s.x.forEach((x, k) => {
      const a = e.px(x), b = e.py(s.y[k]), d = Math.hypot(a - px, b - py);
      if (d < (melhor?.d ?? 28)) melhor = { d, l: { px: a, linhas: [{ cor: s.cor, nome: s.nome, valor: `(${numero(x)}; ${numero(s.y[k])})`, px: a, py: b }] } };
    });
  }
  if (melhor && !e.eixos.esconder) return (melhor as { l: Leitura }).l;
  for (const i of [...itens].reverse()) {
    if (i.t !== "mapa") continue;
    const [ax, ay, bx, by] = numerosDe(i.onde!);
    const c = Math.floor(((px - e.px(ax)) / (e.px(bx) - e.px(ax))) * i.c!), l = Math.floor(((py - e.py(by)) / (e.py(ay) - e.py(by))) * i.l!);
    if (c < 0 || l < 0 || c >= i.c! || l >= i.l!) continue;
    const v = numerosDe(i.p)[l * i.c! + c];
    const onde = i.matriz ? `${i.linhas?.[l] ?? `linha ${l + 1}`}, ${i.colunas?.[c] ?? `coluna ${c + 1}`}` : `(${numero(ax + ((c + 0.5) * (bx - ax)) / i.c!, 3)}; ${numero(by - ((l + 0.5) * (by - ay)) / i.l!, 3)})`;
    return { px, linhas: [{ cor: v < 0 ? "vermelho" : "azul", nome: onde, valor: numero(v) }] };
  }
  return null;
}

/** Os números do que está desenhado, em tabela: serve para conferir e para quem não vê o gráfico. */
function Numeros({ itens, eixos }: { itens: ItemFigura[]; eixos: EixosFigura }) {
  const MAX = 200;
  const tabelas = itens.flatMap((i): { nome?: string; cabecalho: string[]; linhas: string[][] }[] => {
    const p = numerosDe(i.p);
    if (i.t === "linha" || i.t === "pontos" || i.t === "area" || i.t === "seta") {
      const l: string[][] = [];
      for (let k = 0; k + 1 < p.length; k += 2) l.push([numero(p[k]), numero(p[k + 1])]);
      return [{ nome: i.nome, cabecalho: [eixos.x ?? "x", eixos.y ?? "y"], linhas: l }];
    }
    if (i.t === "barras") return [{ nome: i.nome, cabecalho: [eixos.x ?? "", eixos.y ?? "valor"], linhas: p.map((v, k) => [i.nomes?.[k] ?? String(k + 1), numero(v)]) }];
    if (i.t === "mapa") return [{ nome: i.nome, cabecalho: ["", ...Array.from({ length: i.c! }, (_, k) => i.colunas?.[k] ?? String(k + 1))], linhas: Array.from({ length: i.l! }, (_, l) => [i.linhas?.[l] ?? String(l + 1), ...p.slice(l * i.c!, (l + 1) * i.c!).map((v) => numero(v, 3))]) }];
    return [];
  });
  return (
    <div className="space-y-3">
      {tabelas.slice(0, 40).map((t, k) => (
        <Tabela key={k} titulo={t.nome} cabecalho={t.cabecalho} linhas={t.linhas.slice(0, MAX)} sobra={t.linhas.length - MAX} />
      ))}
    </div>
  );
}

export function Tabela({ titulo, cabecalho, linhas, sobra = 0 }: { titulo?: string; cabecalho: string[]; linhas: (string | number)[][]; sobra?: number }) {
  const ehNumero = (v: string | number) => typeof v === "number" || /^[−-]?[\d.,]+( × 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?$/.test(v) || v === "—" || v === "∞" || v === "−∞";
  const direita = cabecalho.map((_, j) => linhas.length > 0 && linhas.every((l) => l[j] === "" || ehNumero(l[j])));
  return (
    <div className="max-h-96 overflow-auto rounded-lg border" tabIndex={0} role="group" aria-label={titulo ? `Tabela: ${titulo}` : "Tabela"}>
      <table className="w-full text-sm">
        {titulo && <caption className="px-3 pt-2 text-left text-xs font-medium"><Idx>{titulo}</Idx></caption>}
        <thead className="sticky top-0 bg-card">
          <tr className="border-b">
            {cabecalho.map((c, j) => (
              <th key={j} scope="col" className={`px-3 py-1.5 text-xs font-semibold ${direita[j] ? "text-right" : "text-left"}`}>
                <Idx>{c}</Idx>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((l, i) => (
            <tr key={i} className="border-b border-border/50 last:border-0">
              {l.map((v, j) => (
                <td key={j} className={`px-3 py-1 ${direita[j] ? "text-right font-mono text-[13px] tabular-nums" : ""}`}>
                  {typeof v === "number" ? numero(v) : <Idx>{v}</Idx>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {sobra > 0 && <p className="px-3 py-1.5 text-xs text-muted-foreground">e mais {sobra} linhas</p>}
    </div>
  );
}

export function Figura({ f }: { f: FiguraLua }) {
  const id = useId().replace(/[^\w-]/g, "");
  const caixa = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [w, setW] = useState(0);
  const n = f.quadros?.length ?? 0;
  const [quadro, setQuadro] = useState(0);
  const [tocando, setTocando] = useState(false);
  const [lendo, setLendo] = useState<{ px: number; py: number } | null>(null);
  const [aberta, setAberta] = useState(false); // a tabela de números só existe depois de aberta

  useLayoutEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const mede = () => setW(Math.max(240, Math.round(el.clientWidth)));
    mede();
    const o = new ResizeObserver(mede);
    o.observe(el);
    return () => o.disconnect();
  }, []);

  // anima uma vez e para no último quadro; quem pede menos movimento começa parado
  useEffect(() => {
    setQuadro(0);
    setLendo(null);
    setTocando(n > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [f, n]);
  useEffect(() => {
    if (!tocando) return;
    const t = setInterval(() => setQuadro((q) => Math.min(n - 1, q + 1)), 1000 / Math.max(1, Math.min(30, f.fps ?? 12)));
    return () => clearInterval(t);
  }, [tocando, n, f.fps]);
  useEffect(() => {
    if (tocando && quadro >= n - 1) setTocando(false);
  }, [tocando, quadro, n]);

  const e = useMemo(() => (w ? escala(f, w) : null), [f, w]);
  const fixas = useMemo(() => (e ? marcas(f.itens, e) : []), [f, e]);
  const doQuadro = useMemo(() => f.quadros?.[Math.min(quadro, n - 1)] ?? [], [f, quadro, n]);
  const moveis = useMemo(() => (e ? marcas(doQuadro, e, f.itens.filter((i) => i.t === "barras").length) : []), [e, doQuadro, f.itens]);
  const itens = useMemo(() => [...f.itens, ...doQuadro], [f.itens, doQuadro]);
  const leitura = useMemo(() => (e && lendo ? ler(itens, e, lendo.px, lendo.py) : null), [e, lendo, itens]);
  const legivel = itens.some((i) => i.t === "linha" || i.t === "pontos" || i.t === "mapa") && !(e?.eixos.esconder);

  const aponta = (ev: PointerEvent) => {
    if (!legivel) return;
    const r = svg.current!.getBoundingClientRect();
    setLendo({ px: ev.clientX - r.left, py: ev.clientY - r.top });
  };
  const teclas = (ev: KeyboardEvent) => {
    if (!e || !legivel) return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
    if (ev.key === "Escape") return setLendo(null);
    if (!d) return;
    ev.preventDefault();
    const passo = e.q.w / 40;
    const de = lendo ?? { px: e.q.x + e.q.w / 2, py: e.q.y + e.q.h / 2 };
    setLendo({ px: Math.max(e.q.x, Math.min(e.q.x + e.q.w, de.px + d[0] * passo)), py: Math.max(e.q.y, Math.min(e.q.y + e.q.h, de.py + d[1] * passo)) });
  };

  async function salvar() {
    if (!svg.current || !e) return;
    const copia = svg.current.cloneNode(true) as SVGSVGElement;
    const tema = getComputedStyle(document.documentElement), corpo = getComputedStyle(document.body);
    const vars = ["foreground", "muted-foreground", "card", "border", "g-vermelho", "g-azul", "g-ocre", "g-verde"].map((v) => `--${v}:${(corpo.getPropertyValue(`--${v}`) || tema.getPropertyValue(`--${v}`)).trim()}`);
    copia.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copia.setAttribute("width", String(e.w));
    copia.setAttribute("height", String(e.h));
    copia.setAttribute("style", `${vars.join(";")};background:var(--card);font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif`);
    copia.querySelectorAll("[data-leitura]").forEach((x) => x.remove());
    const png = await svgParaPng(new XMLSerializer().serializeToString(copia), e.w * 3, e.h * 3);
    await mandarImagem(png, "grafico.png");
  }

  const hachuras = [...new Set([...f.itens, ...(f.quadros ?? []).flat()].filter((i) => i.hachura).map((i) => i.cor))];
  return (
    <figure className="space-y-2" data-figura>
      <div ref={caixa} className="relative">
        {e && (
          <svg
            ref={svg}
            viewBox={`0 0 ${e.w} ${e.h}`}
            width={e.w}
            height={e.h}
            role="img"
            aria-label={descreve(f)}
            tabIndex={legivel ? 0 : undefined}
            onKeyDown={teclas}
            onPointerDown={aponta}
            onPointerMove={aponta}
            onPointerLeave={(ev) => ev.pointerType === "mouse" && setLendo(null)}
            onBlur={() => setLendo(null)}
            className="block max-w-full touch-pan-y rounded-sm select-none"
          >
            <defs>
              <clipPath id={`${id}-q`}>
                <rect x={e.q.x - (e.eixos.esconder ? e.q.x : 5)} y={e.q.y - 5} width={e.q.w + (e.eixos.esconder ? e.w : 10)} height={e.q.h + 10} />
              </clipPath>
              {hachuras.map((c) => (
                <pattern key={c} id={`${id}-${c}`} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1={0} y1={0} x2={0} y2={6} stroke={COR[c]} strokeWidth={1.3} />
                </pattern>
              ))}
            </defs>
            <Eixos e={e} />
            <Cabeca e={e} />
            {/* o que é traço fica dentro do quadro; os nomes podem passar um pouco dele */}
            {[fixas, moveis].map((ms, g) => (
              <g key={g}>
                <g clipPath={`url(#${id}-q)`}>{ms.map((m, i) => m.t !== "texto" && <Desenhada key={i} m={m} id={id} />)}</g>
                {ms.map((m, i) => m.t === "texto" && <Desenhada key={i} m={m} id={id} />)}
              </g>
            ))}
            {leitura && (
              <g data-leitura pointerEvents="none">
                {leitura.titulo && <line x1={leitura.px} x2={leitura.px} y1={e.q.y} y2={e.q.y + e.q.h} stroke={COR.tinta} strokeOpacity={0.5} strokeWidth={1} />}
                {leitura.linhas.map((l, i) => l.px !== undefined && Number.isFinite(l.py) && l.py! >= e.q.y - 5 && l.py! <= e.q.y + e.q.h + 5 && <circle key={i} cx={l.px} cy={l.py} r={5} fill={COR[l.cor]} stroke={FUNDO} strokeWidth={2} />)}
              </g>
            )}
          </svg>
        )}
        {e && leitura && leitura.linhas.length > 0 && (
          <div
            role="status"
            data-leitura-caixa
            className="pointer-events-none absolute z-10 max-w-[70%] rounded-lg border bg-popover/95 px-2.5 py-1.5 text-xs shadow-md"
            style={{ top: Math.max(0, e.q.y - 4), ...(leitura.px > e.q.x + e.q.w / 2 ? { left: e.q.x + 4 } : { right: e.w - e.q.x - e.q.w + 4 }) }}
          >
            {leitura.titulo && <p className="font-medium"><Idx>{leitura.titulo}</Idx></p>}
            {leitura.linhas.slice(0, 8).map((l, i) => (
              <p key={i} className="flex items-center gap-1.5">
                <span aria-hidden className="h-0.5 w-3 shrink-0 rounded" style={{ background: COR[l.cor] }} />
                <span className="font-mono font-semibold tabular-nums">{l.valor}</span>
                <span className="text-muted-foreground"><Idx>{l.nome}</Idx></span>
              </p>
            ))}
          </div>
        )}
      </div>
      {n > 1 && (
        <div className="flex items-center gap-3" data-animacao>
          <Button size="sm" variant="secondary" className="h-10 w-10 px-0" aria-label={tocando ? "Pausar" : "Animar"} onClick={() => { if (!tocando && quadro >= n - 1) setQuadro(0); setTocando(!tocando); }}>
            {tocando ? <Pause /> : <Play />}
          </Button>
          <Slider aria-label="Quadro da animação" aria-valuetext={`quadro ${quadro + 1} de ${n}`} min={0} max={n - 1} step={1} value={[quadro]} onValueChange={([v]) => { setTocando(false); setQuadro(v); }} className="py-3" />
          <span className="w-14 shrink-0 text-right font-mono text-xs text-muted-foreground tabular-nums">{quadro + 1}/{n}</span>
        </div>
      )}
      <div className="flex items-start justify-between gap-2">
        <details className="min-w-0 flex-1 text-sm" onToggle={(ev) => setAberta(ev.currentTarget.open)}>
          <summary className="cursor-pointer py-1.5 text-xs text-muted-foreground">Ver os números</summary>
          {aberta && <Numeros itens={itens} eixos={e?.eixos ?? {}} />}
        </details>
        <Button size="sm" variant="ghost" className="h-9 px-2 text-xs text-muted-foreground" onClick={salvar}>
          <ImageDown /> Salvar imagem
        </Button>
      </div>
    </figure>
  );
}
