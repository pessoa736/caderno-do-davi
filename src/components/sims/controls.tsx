"use client";
import { useId } from "react";
import { Slider } from "@/components/ui/slider";
import { fmt } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { Idx } from "@/lib/idx";

export function Knob({
  label,
  value,
  set,
  min,
  max,
  step = 1,
  unit,
  antes,
}: {
  label: React.ReactNode;
  value: number;
  set: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  /** O que vem antes do número: "R$". */
  antes?: string;
}) {
  const id = useId();
  const texto = `${antes ? `${antes} ` : ""}${fmt(value, 4)}${!unit ? "" : unit === "°" ? unit : ` ${unit}`}`;
  return (
    <label className="block space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground" id={id}>
          <Idx>{label}</Idx>
        </span>
        <span className="shrink-0 pl-2 font-mono whitespace-nowrap">{texto}</span>
      </div>
      <Slider value={[value]} min={min} max={max} step={step} onValueChange={([v]) => set(v)} className="py-1" aria-labelledby={id} aria-valuetext={texto} />
    </label>
  );
}

// número e unidade ficam juntos (espaço não separável): "2.250 cm⁴" nunca quebra em duas linhas
const glue = (v: React.ReactNode) => (typeof v === "string" ? v.replace(/^([\u2212-]?[\d.,]+) (?=\S+$)/, "$1\u00A0") : v);

// valor que é frase, como "converge (extremo)", ganha a linha inteira em vez de quebrar em duas dentro de meia largura
const comprido = (k: React.ReactNode, v: React.ReactNode) => typeof v === "string" && v.length > 12 && v.length + (typeof k === "string" ? k.length : 8) > 20;

export function Readout({ items }: { items: [React.ReactNode, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg bg-muted/50 p-2 font-mono text-xs sm:grid-cols-3">
      {items.map(([k, v], i) => (
        <div key={i} className={cn("flex justify-between gap-2", comprido(k, v) && "col-span-2")}>
          <dt className="min-w-0 break-words text-muted-foreground">
            <Idx>{k}</Idx>
          </dt>
          <dd className={cn("text-right font-semibold", typeof v === "string" && !comprido(k, v) && "whitespace-nowrap")}>{glue(v)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** "preta" no tema claro e "branca" no escuro: a cor do traço muda com o tema, e a legenda tem de acompanhar. */
export const Tinta = () => (
  <>
    <span className="dark:hidden">preta</span>
    <span className="hidden dark:inline">branca</span>
  </>
);

// contorno na cor do fundo: texto de SVG legível mesmo sobre linhas e faixas (use com className="stroke-background")
export const HALO = { strokeWidth: 3, strokeLinejoin: "round", style: { paintOrder: "stroke" } } as const;

export function Arrow({ x1, y1, x2, y2, className, w = 2.5, head = 8 }: { x1: number; y1: number; x2: number; y2: number; className?: string; w?: number; head?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 1) return null;
  const h = Math.min(head, len * 0.6);
  const p1 = [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)];
  const p2 = [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)];
  return (
    <g className={className}>
      <line x1={x1} y1={y1} x2={x2 - (h * 0.7) * Math.cos(a)} y2={y2 - (h * 0.7) * Math.sin(a)} stroke="currentColor" strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill="currentColor" />
    </g>
  );
}

/** Botão de ação das simulações: alvo de toque de 40 px. */
export function Btn({ children, onClick, disabled, className }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; className?: string }) {
  return (
    <button onClick={onClick} disabled={disabled} className={cn("min-h-10 rounded-lg border px-2 py-1 text-xs font-medium hover:bg-accent disabled:pointer-events-none disabled:opacity-40", className)}>
      <Idx>{children}</Idx>
    </button>
  );
}

/** Opção de uma escolha única (reação, substância, sistema). */
export function Chip({ children, on, onClick }: { children: React.ReactNode; on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={cn("rounded-full border px-2.5 py-1 text-xs", on ? "border-chem bg-chem/20" : "hover:bg-accent")}>
      {children}
    </button>
  );
}

export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
