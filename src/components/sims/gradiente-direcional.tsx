"use client";
import { useState } from "react";
import { Arrow, Chip, deg, Knob, rad, Readout, Tinta } from "./controls";
import { MapaCampo } from "./campo";
import { fmt } from "@/lib/compare";
import { campos, caminho } from "@/lib/calculo";
import { Idx } from "@/lib/idx";

const W = 240;
const L = 2; // janela de −2 a 2 nos dois eixos
const sx = (x: number) => ((x + L) / (2 * L)) * W;
const sy = (y: number) => W - ((y + L) / (2 * L)) * W;
const GW = 240;
const GH = 70;

export default function GradienteDirecional() {
  const [ci, setCi] = useState(1);
  const [x0, setX0] = useState(1);
  const [y0, setY0] = useState(0.5);
  const [th, setTh] = useState(0);
  const c = campos[ci];
  const gx = c.fx(x0, y0);
  const gy = c.fy(x0, y0);
  const g = Math.hypot(gx, gy);
  const du = (t: number) => gx * Math.cos(rad(t)) + gy * Math.sin(rad(t));
  const ang = g > 1e-9 ? Math.abs(((deg(Math.atan2(gy, gx)) - th + 540) % 360) - 180) : NaN;
  const seta = 0.9; // comprimento das setas no desenho, em unidades de x
  const gsy = (v: number) => GH / 2 - (v / Math.max(g, 1e-9)) * (GH / 2 - 6);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {campos.map((x, i) => (
          <Chip key={x.id} on={i === ci} onClick={() => setCi(i)}>
            f = {x.nome}
          </Chip>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Knob label="x₀" value={x0} set={setX0} min={-1.5} max={1.5} step={0.1} />
        <Knob label="y₀" value={y0} set={setY0} min={-1.5} max={1.5} step={0.1} />
        <Knob label="direção de u" value={th} set={setTh} min={0} max={360} step={5} unit="°" />
      </div>
      <svg viewBox={`0 0 ${W} ${W}`} className="mx-auto w-full max-w-sm" role="img" aria-label={`Mapa de f = ${c.nome} com o gradiente e a direção u no ponto escolhido`}>
        <MapaCampo f={c.f} x0={-L} x1={L} y0={-L} y1={L} sx={sx} sy={sy} />
        {g > 1e-9 && <Arrow x1={sx(x0)} y1={sy(y0)} x2={sx(x0 + (seta * gx) / g)} y2={sy(y0 + (seta * gy) / g)} className="text-bad" />}
        <Arrow x1={sx(x0)} y1={sy(y0)} x2={sx(x0 + seta * Math.cos(rad(th)))} y2={sy(y0 + seta * Math.sin(rad(th)))} className="text-foreground" w={2} />
        <circle cx={sx(x0)} cy={sy(y0)} r={4} className="fill-foreground" />
      </svg>
      <svg viewBox={`0 0 ${GW} ${GH}`} className="w-full" role="img" aria-label="Derivada direcional em função do ângulo de u">
        <line x1={0} y1={GH / 2} x2={GW} y2={GH / 2} className="stroke-foreground/50" />
        <path d={caminho(Array.from({ length: 73 }, (_, i) => [(i / 72) * GW, gsy(du(i * 5))]))} fill="none" className="stroke-calc" strokeWidth={2} />
        <circle cx={(th / 360) * GW} cy={gsy(du(th))} r={4} className="fill-bad" />
      </svg>
      <Readout
        items={[
          ["∇f", `(${fmt(gx)}; ${fmt(gy)})`],
          ["|∇f|", fmt(g)],
          ["D_u f", fmt(du(th))],
          ["ângulo u, ∇f", Number.isNaN(ang) ? "∇f = 0" : `${fmt(ang)}°`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        <Idx>
          Seta vermelha: direção do gradiente. Seta <Tinta />: u. Faixas de tom: curvas de nível. Embaixo, D_u f para cada ângulo de 0° a 360°: o máximo é |∇f|, quando u aponta
          como o gradiente.
        </Idx>
      </p>
      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer select-none">Resposta do desafio</summary>
        <p className="pt-1">
          <Idx>
            <strong>U perpendicular a ∇f.</strong> D_u f = ∇f · u = |∇f| cos θ, e o cosseno zera a 90°. Andar perpendicular ao gradiente é andar sobre a curva de nível: a função não muda.
          </Idx>
        </p>
      </details>
    </div>
  );
}
