"use client";
import { useState } from "react";
import { Arrow, HALO, Knob, Readout, rad } from "./controls";
import { fmt } from "@/lib/compare";

export default function MomentoForca() {
  const [F, setF] = useState(100);
  const [d, setD] = useState(0.3);
  const [th, setTh] = useState(90);
  const M = F * d * Math.sin(rad(th)); // anti-horário positivo
  const arm = d * Math.abs(Math.sin(rad(th)));
  const O = { x: 50, y: 135 };
  const k = 170 / 0.5; // px por metro
  const tip = { x: O.x + d * k, y: O.y };
  const fl = 35 + (F / 200) * 45;
  const fx = Math.cos(rad(th)), fy = -Math.sin(rad(th));
  // pé da perpendicular de O à linha de ação
  const t = (O.x - tip.x) * fx + (O.y - tip.y) * fy;
  const foot = { x: tip.x + t * fx, y: tip.y + t * fy };
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 320 260" className="mx-auto w-full max-w-sm">
        <line x1={tip.x - 400 * fx} y1={tip.y - 400 * fy} x2={tip.x + 400 * fx} y2={tip.y + 400 * fy} className="stroke-muted-foreground/50" strokeDasharray="4 4" />
        <rect x={O.x} y={O.y - 6} width={d * k} height={12} rx={4} className="fill-muted stroke-foreground" />
        <circle cx={O.x} cy={O.y} r={9} className="fill-background stroke-foreground" strokeWidth={2} />
        <text x={O.x - 28} y={O.y + 4} textAnchor="end" className="fill-foreground text-[11px] font-bold">O</text>
        {arm > 0.005 && <line x1={O.x} y1={O.y} x2={foot.x} y2={foot.y} className="stroke-hl" strokeWidth={2.5} />}
        <Arrow x1={tip.x} y1={tip.y} x2={tip.x + fl * fx} y2={tip.y + fl * fy} className="text-bad" w={3} />
        <text x={tip.x + (fl + 11) * fx} y={tip.y + (fl + 11) * fy + 4} textAnchor="middle" className="fill-bad stroke-background text-[11px] font-bold" {...HALO}>F</text>
        {Math.abs(M) > 0.01 && (
          <path
            d={M > 0 ? `M ${O.x + 22} ${O.y} A 22 22 0 1 0 ${O.x} ${O.y + 22}` : `M ${O.x + 22} ${O.y} A 22 22 0 1 1 ${O.x} ${O.y - 22}`}
            className="fill-none stroke-stat"
            strokeWidth={2}
            markerEnd="url(#mh)"
          />
        )}
        <defs>
          <marker id="mh" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="fill-stat" />
          </marker>
        </defs>
      </svg>
      <Knob label="F" value={F} set={setF} min={0} max={200} step={1} unit="N" />
      <Knob label="d (distância de O ao ponto de aplicação)" value={d} set={setD} min={0.05} max={0.5} step={0.01} unit="m" />
      <Knob label="θ (ângulo entre a barra e F, anti-horário)" value={th} set={setTh} min={0} max={360} step={1} unit="°" />
      <Readout
        items={[
          ["M_O = F·d·sen θ", `${fmt(M)} N·m`],
          ["braço d⊥", `${fmt(arm)} m`],
          ["F⊥ = F sen θ", `${fmt(F * Math.sin(rad(th)))} N`],
          ["F∥ = F cos θ", `${fmt(F * Math.cos(rad(th)))} N`],
          ["sentido", Math.abs(M) < 1e-9 ? "—" : M > 0 ? "anti-horário (+)" : "horário (−)"],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        O segmento ocre é o braço de alavanca d⊥ = d·|sen θ|: a distância perpendicular de O até a linha de ação (tracejada). Deslizar F ao longo da linha de ação não muda
        o momento (princípio da transmissibilidade).
      </p>
    </div>
  );
}
