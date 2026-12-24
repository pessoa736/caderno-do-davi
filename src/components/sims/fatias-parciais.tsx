"use client";
import { useState } from "react";
import { Chip, Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { campos, caminho } from "@/lib/calculo";
import { Idx } from "@/lib/idx";

const W = 160;
const H = 120;
const T = Array.from({ length: 81 }, (_, i) => -2 + i * 0.05);

/** Uma fatia z(t) da superfície com a reta tangente em t0. */
function Fatia({ nome, z, t0, incl }: { nome: string; z: (t: number) => number; t0: number; incl: number }) {
  const vs = T.map(z);
  const lo = Math.min(...vs);
  const hi = Math.max(...vs);
  const pad = (hi - lo) * 0.1 || 1;
  const sx = (t: number) => 8 + ((t + 2) / 4) * (W - 16);
  const sy = (v: number) => H - 14 - ((v - lo + pad) / (hi - lo + 2 * pad)) * (H - 22);
  const z0 = z(t0);
  return (
    <figure className="space-y-1">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Fatia ${nome}, com a reta tangente de inclinação ${fmt(incl)}`}>
        <defs>
          <clipPath id={`fatia-${nome}`}>
            <rect x={8} y={4} width={W - 16} height={H - 18} />
          </clipPath>
        </defs>
        <line x1={8} y1={H - 14} x2={W - 8} y2={H - 14} className="stroke-foreground/60" />
        <path d={caminho(T.map((t) => [sx(t), sy(z(t))]))} fill="none" className="stroke-foreground" strokeWidth={2} />
        <line clipPath={`url(#fatia-${nome})`} x1={sx(t0 - 1)} y1={sy(z0 - incl)} x2={sx(t0 + 1)} y2={sy(z0 + incl)} className="stroke-bad" strokeWidth={2} />
        <circle cx={sx(t0)} cy={sy(z0)} r={3.5} className="fill-bad" />
      </svg>
      <figcaption className="text-center text-xs text-muted-foreground">{nome}</figcaption>
    </figure>
  );
}

export default function FatiasParciais() {
  const [ci, setCi] = useState(0);
  const [x0, setX0] = useState(1);
  const [y0, setY0] = useState(1);
  const c = campos[ci];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {campos.map((x, i) => (
          <Chip key={x.id} on={i === ci} onClick={() => setCi(i)}>
            z = {x.nome}
          </Chip>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Knob label="x₀" value={x0} set={setX0} min={-2} max={2} step={0.1} />
        <Knob label="y₀" value={y0} set={setY0} min={-2} max={2} step={0.1} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Fatia nome="y = y₀, x varia" z={(t) => c.f(t, y0)} t0={x0} incl={c.fx(x0, y0)} />
        <Fatia nome="x = x₀, y varia" z={(t) => c.f(x0, t)} t0={y0} incl={c.fy(x0, y0)} />
      </div>
      <Readout
        items={[
          ["f(x₀, y₀)", fmt(c.f(x0, y0))],
          ["f_x", fmt(c.fx(x0, y0))],
          ["f_y", fmt(c.fy(x0, y0))],
        ]}
      />
      <p className="text-xs text-muted-foreground">Cada gráfico é um corte da superfície; a reta vermelha é a tangente ao corte, e a inclinação dela é a derivada parcial.</p>
      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer select-none">Resposta do desafio</summary>
        <p className="pt-1">
          <Idx>
            <strong>Opostos.</strong> F_x = 2x = 2 e f_y = −2y = −2. Andando no sentido de x a sela sobe; no sentido de y ela desce. Cada parcial olha uma fatia só.
          </Idx>
        </p>
      </details>
    </div>
  );
}
