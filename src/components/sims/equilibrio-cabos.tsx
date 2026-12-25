"use client";
import { useState } from "react";
import { Arrow, HALO, Knob, Readout, rad } from "./controls";
import { fmt } from "@/lib/compare";

export default function EquilibrioCabos() {
  const [W, setW] = useState(500);
  const [t1, setT1] = useState(30);
  const [t2, setT2] = useState(45);
  // ΣFx: −T1 cosθ1 + T2 cosθ2 = 0 ; ΣFy: T1 senθ1 + T2 senθ2 − W = 0
  const den = Math.sin(rad(t1 + t2));
  const T1 = (W * Math.cos(rad(t2))) / den;
  const T2 = (W * Math.cos(rad(t1))) / den;
  // desenho: anel em (160, 150); cada cabo sobe até o teto (y = 20) ou, se for quase horizontal, até a parede
  const X = 160, Y = 150, top = 20, MEIO = 150;
  const L1 = Math.min(MEIO, (Y - top) / Math.tan(rad(t1)));
  const L2 = Math.min(MEIO, (Y - top) / Math.tan(rad(t2)));
  const H1 = L1 * Math.tan(rad(t1));
  const H2 = L2 * Math.tan(rad(t2));
  const arco = 34; // raio do arco que marca θ, da horizontal até o cabo
  const s = 60 / Math.max(W, T1, T2); // escala das setas do DCL
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 320 260" className="mx-auto w-full max-w-sm">
        <path d="M0 170V10H320V170H310V20H10V170Z" className="fill-muted" />
        <line x1={X - 60} y1={Y} x2={X + 60} y2={Y} className="stroke-muted-foreground/60" strokeDasharray="4 3" />
        <line x1={X} y1={Y} x2={X - L1} y2={Y - H1} className="stroke-muted-foreground" strokeWidth={2} />
        <line x1={X} y1={Y} x2={X + L2} y2={Y - H2} className="stroke-muted-foreground" strokeWidth={2} />
        <circle cx={X - L1} cy={Y - H1} r={3} className="fill-muted-foreground" />
        <circle cx={X + L2} cy={Y - H2} r={3} className="fill-muted-foreground" />
        <path d={`M${X - arco} ${Y}A${arco} ${arco} 0 0 1 ${X - arco * Math.cos(rad(t1))} ${Y - arco * Math.sin(rad(t1))}`} className="fill-none stroke-muted-foreground" />
        <path d={`M${X + arco} ${Y}A${arco} ${arco} 0 0 0 ${X + arco * Math.cos(rad(t2))} ${Y - arco * Math.sin(rad(t2))}`} className="fill-none stroke-muted-foreground" />
        <line x1={X} y1={Y} x2={X} y2={Y + 50} className="stroke-muted-foreground" strokeWidth={2} />
        <rect x={X - 22} y={Y + 50} width={44} height={34} rx={3} className="fill-muted stroke-foreground" />
        <text x={X} y={Y + 72} textAnchor="middle" className="fill-foreground text-[11px] font-bold">W</text>
        <circle cx={X} cy={Y} r={5} className="fill-background stroke-foreground" strokeWidth={2} />
        {/* DCL do anel */}
        <Arrow x1={X} y1={Y} x2={X - T1 * s * Math.cos(rad(t1)) * 1.6} y2={Y - T1 * s * Math.sin(rad(t1)) * 1.6} className="text-chem" />
        <Arrow x1={X} y1={Y} x2={X + T2 * s * Math.cos(rad(t2)) * 1.6} y2={Y - T2 * s * Math.sin(rad(t2)) * 1.6} className="text-stat" />
        <text x={X - 70} y={Y + 18} className="fill-chem text-[11px] font-bold">T1 = {fmt(T1)} N</text>
        <text x={X + 18} y={Y + 18} className="fill-stat text-[11px] font-bold">T2 = {fmt(T2)} N</text>
        <text x={X - (arco + 12) * Math.cos(rad(t1 / 2))} y={Y - (arco + 12) * Math.sin(rad(t1 / 2)) + 3} textAnchor="middle" className="fill-foreground stroke-background text-[10px]" {...HALO}>θ1</text>
        <text x={X + (arco + 12) * Math.cos(rad(t2 / 2))} y={Y - (arco + 12) * Math.sin(rad(t2 / 2)) + 3} textAnchor="middle" className="fill-foreground stroke-background text-[10px]" {...HALO}>θ2</text>
      </svg>
      <Knob label="Peso W" value={W} set={setW} min={10} max={1000} step={10} unit="N" />
      <Knob label="θ1 (cabo 1 com a horizontal)" value={t1} set={setT1} min={3} max={87} unit="°" />
      <Knob label="θ2 (cabo 2 com a horizontal)" value={t2} set={setT2} min={3} max={87} unit="°" />
      <Readout
        items={[
          ["T1", `${fmt(T1)} N`],
          ["T2", `${fmt(T2)} N`],
          ["T1/W", fmt(T1 / W)],
          ["T2/W", fmt(T2 / W)],
          ["ΣFx", fmt(-T1 * Math.cos(rad(t1)) + T2 * Math.cos(rad(t2)) + 0)],
          ["ΣFy", fmt(T1 * Math.sin(rad(t1)) + T2 * Math.sin(rad(t2)) - W + 0)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Solução: T1 = W·cos θ2 / sen(θ1+θ2) e T2 = W·cos θ1 / sen(θ1+θ2). Com θ1+θ2 → 0 (cabos quase horizontais) o denominador vai a zero e as trações explodem — por isso
        um varal bem esticado arrebenta fácil.
      </p>
    </div>
  );
}
