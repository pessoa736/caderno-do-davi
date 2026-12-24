"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { MindNode } from "@/content/types";
import { larguraTexto, quebrar } from "@/lib/largura-texto";
import { IdxSvg } from "@/lib/idx";
import { Linha } from "@/lib/md";

// Mapa mental em SVG, layout de árvore da esquerda para a direita.
// As três primeiras colunas cabem na largura da tela, no celular também: o nó encolhe em vez de sair cortado.
// Quem abre mais níveis rola na horizontal; nós colapsáveis para não virar parede de texto.
const LETRA = 12;
const LH = 14; // altura de linha
const PAD = 6;
const MARGEM = 8; // do texto até a borda esquerda do nó
const BOTAO = 14; // o que o ± toma do texto, à direita

/** Largura do nó e espaço entre colunas para uma área de `area` px. */
export function geometria(area: number) {
  const vao = area >= 480 ? 40 : 12;
  return { W: Math.max(92, Math.min(132, Math.floor((area - 2 * vao - 2) / 3))), GX: vao };
}

interface Laid {
  node: MindNode;
  path: string;
  x: number;
  y: number;
  h: number;
  lines: string[];
  depth: number;
  parent?: Laid;
  hasKids: boolean;
  cabe: number; // largura que o texto pode ocupar
}

function initialOpen(root: MindNode, depth: number): Set<string> {
  const s = new Set<string>();
  const walk = (n: MindNode, p: string, d: number) => {
    if (d < depth) s.add(p);
    n.children?.forEach((c, i) => walk(c, `${p}.${i}`, d + 1));
  };
  walk(root, "0", 0);
  return s;
}

export function MindMap({ root, initialDepth = 2 }: { root: MindNode; initialDepth?: number }) {
  const [open, setOpen] = useState(() => initialOpen(root, initialDepth));
  const [sel, setSel] = useState<string | null>(null);
  // começa pela área de um celular comum (412 px de tela) e se ajusta à de verdade
  const [area, setArea] = useState(362);
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = () => el.clientWidth && setArea(el.clientWidth - 8);
    medir();
    const o = new ResizeObserver(medir);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  const { W, GX } = geometria(area);

  const { nodes, width, height } = useMemo(() => {
    const out: Laid[] = [];
    let cursor = 0;
    const place = (n: MindNode, path: string, depth: number, parent?: Laid): Laid => {
      const cabe = W - MARGEM - 6 - (n.children?.length ? BOTAO : 0);
      const lines = quebrar(n.label, cabe, LETRA);
      const h = lines.length * LH + PAD * 2;
      const kids = open.has(path) ? n.children ?? [] : [];
      const me: Laid = { node: n, path, x: depth * (W + GX), y: 0, h, lines, depth, parent, hasKids: !!n.children?.length, cabe };
      out.push(me);
      if (kids.length) {
        const placed = kids.map((c, i) => place(c, `${path}.${i}`, depth + 1, me));
        me.y = (placed[0].y + placed[placed.length - 1].y) / 2;
      } else {
        me.y = cursor + h / 2;
        cursor += h + 10;
      }
      return me;
    };
    place(root, "0", 0);
    const maxD = Math.max(...out.map((n) => n.depth));
    return { nodes: out, width: (maxD + 1) * (W + GX) - GX + 2, height: cursor };
  }, [root, open, W, GX]);

  const selected = nodes.find((n) => n.path === sel);

  return (
    <div className="rounded-xl border">
      <div ref={caixa} data-mapa className="overflow-x-auto p-1">
        <svg width={width} height={height} className="block font-sans" role="img" aria-label={`Mapa mental: ${root.label}`}>
          {nodes.map(
            (n) =>
              n.parent && (
                <path
                  key={"e" + n.path}
                  d={`M${n.parent.x + W},${n.parent.y} C${n.parent.x + W + GX / 2},${n.parent.y} ${n.x - GX / 2},${n.y} ${n.x},${n.y}`}
                  className="fill-none stroke-muted-foreground/40"
                  strokeWidth={1.5}
                />
              ),
          )}
          {nodes.map((n) => {
            const isOpen = open.has(n.path);
            const active = sel === n.path;
            return (
              <g key={n.path} transform={`translate(${n.x},${n.y - n.h / 2})`} className="cursor-pointer">
                <rect
                  width={W}
                  height={n.h}
                  rx={8}
                  onClick={() => setSel(active ? null : n.path)}
                  className={
                    n.depth === 0
                      ? "fill-primary stroke-primary"
                      : active
                        ? "fill-accent stroke-foreground"
                        : n.node.note
                          ? "fill-card stroke-border"
                          : "fill-muted stroke-border"
                  }
                />
                <text
                  x={MARGEM}
                  y={PAD + LH - 3}
                  onClick={() => setSel(active ? null : n.path)}
                  className={n.depth === 0 ? "fill-primary-foreground text-[12px] font-semibold" : "fill-foreground text-[12px]"}
                >
                  {n.lines.map((l, i) => (
                    <tspan key={i} x={MARGEM} dy={i ? LH : 0} {...(larguraTexto(l, LETRA) > n.cabe && { textLength: n.cabe, lengthAdjust: "spacingAndGlyphs" as const })}>
                      <IdxSvg texto={l} px={LETRA} />
                    </tspan>
                  ))}
                </text>
                {n.hasKids && (
                  <g
                    transform={`translate(${W - 10},${n.h / 2})`}
                    onClick={() => {
                      const s = new Set(open);
                      if (isOpen) s.delete(n.path);
                      else s.add(n.path);
                      setOpen(s);
                    }}
                  >
                    <circle r={9} className="fill-background stroke-muted-foreground" />
                    <text textAnchor="middle" dy={4} className="fill-foreground text-[12px] font-bold select-none">
                      {isOpen ? "−" : "+"}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      {selected?.node.note && (
        <div className="border-t px-3 py-2 text-sm">
          <strong><Linha text={selected.node.label} />:</strong> <Linha text={selected.node.note} />
        </div>
      )}
    </div>
  );
}
