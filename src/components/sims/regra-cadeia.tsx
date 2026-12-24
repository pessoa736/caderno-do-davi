"use client";
import { useState } from "react";
import { Arrow, Chip, Knob, Readout, rad } from "./controls";
import { MapaCampo } from "./campo";
import { fmt } from "@/lib/compare";
import { campos, caminho } from "@/lib/calculo";
import { Idx } from "@/lib/idx";

const W = 240;
const L = 2;
const sx = (x: number) => ((x + L) / (2 * L)) * W;
const sy = (y: number) => W - ((y + L) / (2 * L)) * W;
const GW = 300;
const GH = 90;

export default function RegraCadeia() {
  const [ci, setCi] = useState(0);
  const [rho, setRho] = useState(1.2);
  const [t, setT] = useState(30);
  const c = campos[ci];
  const tr = rad(t);
  const x = rho * Math.cos(tr);
  const y = rho * Math.sin(tr);
  const xp = -rho * Math.sin(tr); // dx/dt
  const yp = rho * Math.cos(tr); // dy/dt
  const fx = c.fx(x, y);
  const fy = c.fy(x, y);
  const dz = fx * xp + fy * yp;
  const z = (a: number) => c.f(rho * Math.cos(rad(a)), rho * Math.sin(rad(a)));
  const vals = Array.from({ length: 73 }, (_, i) => z(i * 5));
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pad = (hi - lo) * 0.1 || 1;
  const gx = (a: number) => 8 + (a / 360) * (GW - 16);
  const gy = (v: number) => GH - 8 - ((v - lo + pad) / (hi - lo + 2 * pad)) * (GH - 16);
  const meia = 40; // meia largura da reta tangente, em graus
  const seta = 0.6;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {campos.map((k, i) => (
          <Chip key={k.id} on={i === ci} onClick={() => setCi(i)}>
            z = {k.nome}
          </Chip>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Knob label="raio do caminho" value={rho} set={setRho} min={0.4} max={1.8} step={0.1} />
        <Knob label="tempo t (ângulo no caminho)" value={t} set={setT} min={0} max={360} step={5} unit="°" />
      </div>
      <svg viewBox={`0 0 ${W} ${W}`} className="mx-auto w-full max-w-sm" role="img" aria-label={`Mapa de z = ${c.nome}, o caminho circular e, no ponto, a velocidade e o gradiente`}>
        <MapaCampo f={c.f} x0={-L} x1={L} y0={-L} y1={L} sx={sx} sy={sy} />
        <circle cx={sx(0)} cy={sy(0)} r={sx(rho) - sx(0)} fill="none" className="stroke-foreground" strokeWidth={1.5} strokeDasharray="4 3" />
        {Math.hypot(fx, fy) > 1e-9 && <Arrow x1={sx(x)} y1={sy(y)} x2={sx(x + (seta * fx) / Math.hypot(fx, fy))} y2={sy(y + (seta * fy) / Math.hypot(fx, fy))} className="text-bad" />}
        <Arrow x1={sx(x)} y1={sy(y)} x2={sx(x + (seta * xp) / rho)} y2={sy(y + (seta * yp) / rho)} className="text-hl" w={2} />
        <circle cx={sx(x)} cy={sy(y)} r={4} className="fill-foreground" />
      </svg>
      <svg viewBox={`0 0 ${GW} ${GH}`} className="w-full" role="img" aria-label="Altura z ao longo do caminho, com a reta tangente no tempo escolhido">
        <defs>
          <clipPath id="cadeia-janela">
            <rect x={8} y={2} width={GW - 16} height={GH - 6} />
          </clipPath>
        </defs>
        <path d={caminho(vals.map((v, i) => [gx(i * 5), gy(v)]))} fill="none" className="stroke-foreground" strokeWidth={2} />
        <line clipPath="url(#cadeia-janela)" x1={gx(t - meia)} y1={gy(z(t) - dz * rad(meia))} x2={gx(t + meia)} y2={gy(z(t) + dz * rad(meia))} className="stroke-bad" strokeWidth={2} />
        <circle cx={gx(t)} cy={gy(z(t))} r={4} className="fill-bad" />
        <text x={GW - 8} y={GH - 1} textAnchor="end" fontSize={9} className="fill-muted-foreground">
          t = 360°
        </text>
        <text x={8} y={GH - 1} fontSize={9} className="fill-muted-foreground">
          t = 0°
        </text>
      </svg>
      <Readout
        items={[
          ["(x, y)", `(${fmt(x)}; ${fmt(y)})`],
          ["(x′, y′)", `(${fmt(xp)}; ${fmt(yp)})`],
          ["f_x · x′", fmt(fx * xp)],
          ["f_y · y′", fmt(fy * yp)],
          ["dz/dt", fmt(dz)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        <Idx>
          Um ponto anda no círculo x = ρ cos t, y = ρ sen t, e a altura z = f(x(t), y(t)) vira função só de t (gráfico de baixo). A regra da cadeia dá a inclinação dela:
          dz/dt = f_x·x′ + f_y·y′, ou seja, ∇f · velocidade. Seta vermelha: ∇f; seta ocre: a velocidade. Quando as duas ficam perpendiculares, dz/dt = 0 e o gráfico de
          baixo está num pico ou num vale. (t em radianos na conta; o eixo mostra graus.)
        </Idx>
      </p>
    </div>
  );
}
