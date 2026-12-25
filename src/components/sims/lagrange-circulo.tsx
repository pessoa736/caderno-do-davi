"use client";
import { useState } from "react";
import { Arrow, Chip, deg, Knob, rad, Readout, Tinta } from "./controls";
import { MapaCampo } from "./campo";
import { fmt } from "@/lib/compare";
import { lagranges, caminho } from "@/lib/calculo";

const W = 240;
const L = 3.2;
const sx = (x: number) => ((x + L) / (2 * L)) * W;
const sy = (y: number) => W - ((y + L) / (2 * L)) * W;
const GW = 240;
const GH = 70;

export default function LagrangeCirculo() {
  const [pi, setPi] = useState(0);
  const [t, setT] = useState(0);
  const p = lagranges[pi];
  const pt = (a: number) => [p.r * Math.cos(rad(a)), p.r * Math.sin(rad(a))] as const;
  const [x, y] = pt(t);
  const fx = p.fx(x, y);
  const fy = p.fy(x, y);
  const gx = 2 * x;
  const gy = 2 * y;
  const nf = Math.hypot(fx, fy);
  const ng = Math.hypot(gx, gy);
  const ang = nf > 1e-9 ? deg(Math.acos(Math.max(-1, Math.min(1, (fx * gx + fy * gy) / (nf * ng))))) : NaN;
  const paralelos = !Number.isNaN(ang) && (ang < 2 || ang > 178);
  const vals = Array.from({ length: 73 }, (_, i) => p.f(...pt(i * 5)));
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const gsy = (v: number) => GH - 6 - ((v - lo) / (hi - lo)) * (GH - 12);
  const seta = 0.9;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {lagranges.map((x, i) => (
          <Chip key={x.id} on={i === pi} onClick={() => setPi(i)}>
            {x.nome}
          </Chip>
        ))}
      </div>
      <Knob label="posição na circunferência" value={t} set={setT} min={0} max={360} step={1} unit="°" />
      <svg viewBox={`0 0 ${W} ${W}`} className="mx-auto w-full max-w-sm" role="img" aria-label={`Mapa de f, a circunferência da restrição e os gradientes no ponto escolhido`}>
        <MapaCampo f={p.f} x0={-L} x1={L} y0={-L} y1={L} sx={sx} sy={sy} />
        <circle cx={sx(0)} cy={sy(0)} r={sx(p.r) - sx(0)} fill="none" className="stroke-foreground" strokeWidth={2} />
        {nf > 1e-9 && <Arrow x1={sx(x)} y1={sy(y)} x2={sx(x + (seta * fx) / nf)} y2={sy(y + (seta * fy) / nf)} className="text-bad" />}
        <Arrow x1={sx(x)} y1={sy(y)} x2={sx(x + (seta * gx) / ng)} y2={sy(y + (seta * gy) / ng)} className="text-foreground" w={2} />
        <circle cx={sx(x)} cy={sy(y)} r={4.5} className={paralelos ? "fill-ok" : "fill-foreground"} />
      </svg>
      <svg viewBox={`0 0 ${GW} ${GH}`} className="w-full" role="img" aria-label="Valor de f ao longo da circunferência">
        <path d={caminho(vals.map((v, i) => [(i / 72) * GW, gsy(v)]))} fill="none" className="stroke-calc" strokeWidth={2} />
        <circle cx={(t / 360) * GW} cy={gsy(p.f(x, y))} r={4} className="fill-bad" />
      </svg>
      <Readout
        items={[
          ["(x, y)", `(${fmt(x)}; ${fmt(y)})`],
          ["f", fmt(p.f(x, y), 4)],
          ["ângulo ∇f, ∇g", Number.isNaN(ang) ? "∇f = 0" : `${fmt(ang)}°`],
          ["λ", paralelos ? fmt((fx * gx + fy * gy) / (ng * ng)) : "não paralelos"],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Seta vermelha: ∇f. Seta <Tinta />: ∇g, sempre perpendicular à circunferência. Quando as duas ficam na mesma reta, o ponto fica verde: é candidato a máximo ou mínimo.
        Embaixo, f ao longo da volta toda.
      </p>
      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer select-none">Resposta do desafio</summary>
        <p className="pt-1">
          <strong>(1, 2).</strong> Nos quatro pontos f vale 5, 4, cerca de 4,47 e cerca de 2,24. Em (1, 2), ∇f = (1, 2) e ∇g = (2, 4) apontam na mesma direção, com λ = 1/2: é a condição de Lagrange.
        </p>
      </details>
    </div>
  );
}
