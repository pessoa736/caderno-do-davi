"use client";
import { useMemo, useState } from "react";
import type { MindNode } from "@/content/types";

// Mapa mental em SVG, layout de árvore da esquerda para a direita.
// Mobile: rola na horizontal; nós colapsáveis para não virar parede de texto.
const W = 132; // largura do nó
const GX = 40; // espaço horizontal entre níveis
const LH = 14; // altura de linha
const PAD = 6;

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
}

function wrap(label: string, max = 17): string[] {
  const words = label.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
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

  const { nodes, width, height } = useMemo(() => {
    const out: Laid[] = [];
    let cursor = 0;
    const place = (n: MindNode, path: string, depth: number, parent?: Laid): Laid => {
      const lines = wrap(n.label);
      const h = lines.length * LH + PAD * 2;
      const kids = open.has(path) ? n.children ?? [] : [];
      const me: Laid = { node: n, path, x: depth * (W + GX), y: 0, h, lines, depth, parent, hasKids: !!n.children?.length };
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
    return { nodes: out, width: (maxD + 1) * (W + GX) - GX + 4, height: cursor };
  }, [root, open]);

  const selected = nodes.find((n) => n.path === sel);

  return (
    <div className="rounded-xl border">
      <div className="overflow-x-auto p-2">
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
                  x={8}
                  y={PAD + LH - 3}
                  onClick={() => setSel(active ? null : n.path)}
                  className={n.depth === 0 ? "fill-primary-foreground text-[12px] font-semibold" : "fill-foreground text-[12px]"}
                >
                  {n.lines.map((l, i) => (
                    <tspan key={i} x={8} dy={i ? LH : 0}>
                      {l}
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
          <strong>{selected.node.label}:</strong> {selected.node.note}
        </div>
      )}
    </div>
  );
}
