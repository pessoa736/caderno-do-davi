"use client";
import { useState } from "react";
import { Arrow, HALO, Knob, Readout, deg, rad } from "./controls";
import { fmt } from "@/lib/compare";
import { Idx, IdxSvg } from "@/lib/idx";

// Cantoneira (perna horizontal a, perna vertical b, espessura t), em cm. Origem no canto externo.
//   ① horizontal: x ∈ [0, a], y ∈ [0, t]      ② vertical: x ∈ [0, t], y ∈ [t, b]
export default function MohrInercia() {
  const [a, setA] = useState(10);
  const [b, setB] = useState(10);
  const [t0, setT] = useState(2);
  const [th, setTh] = useState(0);
  const t = Math.min(t0, Math.min(a, b) - 1);

  const A1 = a * t;
  const x1 = a / 2;
  const y1 = t / 2;
  const A2 = t * (b - t);
  const x2 = t / 2;
  const y2 = t + (b - t) / 2;
  const A = A1 + A2;
  const xC = (A1 * x1 + A2 * x2) / A;
  const yC = (A1 * y1 + A2 * y2) / A;
  // eixos centroidais paralelos às pernas
  const Ix = (a * t ** 3) / 12 + A1 * (y1 - yC) ** 2 + (t * (b - t) ** 3) / 12 + A2 * (y2 - yC) ** 2;
  const Iy = (t * a ** 3) / 12 + A1 * (x1 - xC) ** 2 + ((b - t) * t ** 3) / 12 + A2 * (x2 - xC) ** 2;
  const Ixy = A1 * (x1 - xC) * (y1 - yC) + A2 * (x2 - xC) * (y2 - yC);

  const avg = (Ix + Iy) / 2;
  const dif = (Ix - Iy) / 2;
  const R = Math.hypot(dif, Ixy);
  const I1 = avg + R;
  const I2 = avg - R;
  const thP = 0.5 * deg(Math.atan2(-2 * Ixy, Ix - Iy)); // eixo de I_máx, em (−90°, 90°]
  const tr = rad(th);
  const Iu = avg + dif * Math.cos(2 * tr) - Ixy * Math.sin(2 * tr);
  const Iv = avg - dif * Math.cos(2 * tr) + Ixy * Math.sin(2 * tr);
  const Iuv = dif * Math.sin(2 * tr) + Ixy * Math.cos(2 * tr);

  // ---- desenho da seção ----
  const s = 150 / Math.max(a, b);
  const x0 = (330 - a * s) / 2;
  const y0 = (235 + b * s) / 2;
  const P = (x: number, y: number) => `${x0 + x * s},${y0 - y * s}`;
  const cx = x0 + xC * s;
  const cy = y0 - yC * s;
  const dir = (g: number) => [Math.cos(rad(g)), -Math.sin(rad(g))] as const; // ângulo matemático → tela
  const [ux, uy] = dir(th);
  const [vx, vy] = dir(th + 90);
  const [p1x, p1y] = dir(thP);
  const L = 72; // cabe no desenho até com u ou v apontando para baixo

  // ---- círculo de Mohr ----
  const ox = 22;
  const oy = 108;
  const sm = Math.min(280 / (1.06 * I1), 92 / Math.max(R, 1e-9));
  const mx = (I: number) => ox + I * sm;
  const my = (Ip: number) => oy - Ip * sm;
  const ccx = mx(avg);
  const alA = Math.atan2(Ixy, dif); // ângulo do ponto A no plano (I, I_xy)
  const alP = alA + 2 * tr;
  const rho = 24;
  const arc =
    Math.abs(th) > 1
      ? `M ${ccx + rho * Math.cos(alA)} ${oy - rho * Math.sin(alA)} A ${rho} ${rho} 0 0 ${th > 0 ? 0 : 1} ${ccx + rho * Math.cos(alP)} ${oy - rho * Math.sin(alP)}`
      : null;

  const cm4 = (v: number) => `${fmt(v)} cm⁴`;

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 330 235" className="mx-auto w-full max-w-md">
        <polygon points={[P(0, 0), P(a, 0), P(a, t), P(t, t), P(t, b), P(0, b)].join(" ")} className="fill-muted stroke-foreground" strokeWidth={1.5} />
        {/* eixos centroidais x, y */}
        <line x1={6} y1={cy} x2={324} y2={cy} className="stroke-muted-foreground/60" strokeDasharray="4 3" />
        <line x1={cx} y1={6} x2={cx} y2={229} className="stroke-muted-foreground/60" strokeDasharray="4 3" />
        <text x={316} y={cy - 4} className="fill-muted-foreground text-[10px]">
          x
        </text>
        <text x={cx + 4} y={14} className="fill-muted-foreground text-[10px]">
          y
        </text>
        {/* eixos principais (referência) */}
        <line x1={cx - p1x * 150} y1={cy - p1y * 150} x2={cx + p1x * 150} y2={cy + p1y * 150} className="stroke-ok" strokeDasharray="1 4" strokeLinecap="round" strokeWidth={2} />
        <line x1={cx + p1y * 150} y1={cy - p1x * 150} x2={cx - p1y * 150} y2={cy + p1x * 150} className="stroke-ok" strokeDasharray="1 4" strokeLinecap="round" strokeWidth={2} />
        {/* eixos u, v girados */}
        <Arrow x1={cx - ux * 30} y1={cy - uy * 30} x2={cx + ux * L} y2={cy + uy * L} className="text-stat" w={2.5} />
        <Arrow x1={cx - vx * 30} y1={cy - vy * 30} x2={cx + vx * L} y2={cy + vy * L} className="text-chem" w={2.5} />
        <text x={cx + ux * (L + 8) - 3} y={cy + uy * (L + 8) + 4} className="fill-stat text-[11px] font-bold">
          u
        </text>
        <text x={cx + vx * (L + 8) - 3} y={cy + vy * (L + 8) + 4} className="fill-chem text-[11px] font-bold">
          v
        </text>
        <circle cx={cx} cy={cy} r={4} className="fill-hl stroke-foreground" />
        <text x={322} y={228} textAnchor="end" className="fill-ok stroke-background text-[9px]" {...HALO}>
          pontilhado verde: eixos principais
        </text>
      </svg>

      <svg viewBox="0 0 330 215" className="mx-auto w-full max-w-md rounded-lg border bg-muted/20">
        <line x1={ox} y1={oy} x2={326} y2={oy} className="stroke-border" />
        <line x1={ox} y1={8} x2={ox} y2={208} className="stroke-border" />
        <text x={314} y={oy + 12} className="fill-muted-foreground text-[10px]">
          I
        </text>
        <text x={ox + 4} y={16} className="fill-muted-foreground text-[10px]">
          <IdxSvg texto="I_xy" px={10} />
        </text>
        <circle cx={ccx} cy={oy} r={R * sm} className="fill-none stroke-foreground" strokeWidth={1.5} />
        <line x1={mx(Ix)} y1={my(Ixy)} x2={mx(Iy)} y2={my(-Ixy)} className="stroke-muted-foreground" strokeDasharray="3 3" />
        <circle cx={mx(Ix)} cy={my(Ixy)} r={3} className="fill-muted-foreground" />
        <text x={mx(Ix) + (dif > 0.01 ? -7 : 7)} y={my(Ixy) + (Ixy < 0 ? -14 : 20)} textAnchor={dif > 0.01 ? "end" : "start"} className="fill-foreground stroke-background text-[9px]" {...HALO}>
          A (θ = 0)
        </text>
        {arc && <path d={arc} className="fill-none stroke-bad" strokeWidth={2} />}
        <line x1={mx(Iu)} y1={my(Iuv)} x2={mx(Iv)} y2={my(-Iuv)} className="stroke-stat" strokeWidth={2.5} />
        <circle cx={mx(Iu)} cy={my(Iuv)} r={4.5} className="fill-stat" />
        <circle cx={mx(Iv)} cy={my(-Iuv)} r={4.5} className="fill-chem" />
        <text x={mx(Iu) + 6} y={my(Iuv) + (Iuv > 0 ? -6 : 12)} className="fill-stat text-[10px] font-bold">
          u
        </text>
        <text x={mx(Iv) - 14} y={my(-Iuv) + (Iuv > 0 ? 14 : -6)} className="fill-chem text-[10px] font-bold">
          v
        </text>
        <circle cx={mx(I1)} cy={oy} r={4} className="fill-none stroke-ok" strokeWidth={2} />
        <circle cx={mx(I2)} cy={oy} r={4} className="fill-none stroke-ok" strokeWidth={2} />
        <text x={mx(I1) + 7} y={oy - 6} className="fill-ok stroke-background text-[10px] font-bold" {...HALO}>
          I₁
        </text>
        <text x={mx(I2) - 7} y={oy - 6} textAnchor="end" className="fill-ok stroke-background text-[10px] font-bold" {...HALO}>
          I₂
        </text>
        <text x={ox + 8} y={206} className="fill-bad text-[10px] font-bold">
          2θ = {fmt(2 * th)}°
        </text>
      </svg>

      <Knob label="perna horizontal a" value={a} set={setA} min={4} max={14} step={0.5} unit="cm" />
      <Knob label="perna vertical b" value={b} set={setB} min={4} max={14} step={0.5} unit="cm" />
      <Knob label="espessura t" value={t} set={setT} min={1} max={4} step={0.25} unit="cm" />
      <Knob label="θ: giro dos eixos u, v (anti-horário)" value={th} set={setTh} min={-90} max={90} step={1} unit="°" />
      <Readout
        items={[
          ["Ī_x", cm4(Ix)],
          ["Ī_y", cm4(Iy)],
          ["Ī_xy", cm4(Ixy)],
          ["I_u", cm4(Iu)],
          ["I_v", cm4(Iv)],
          ["I_uv", cm4(Math.abs(Iuv) < 1e-6 ? 0 : Iuv)],
          ["I_u + I_v", cm4(Iu + Iv)],
          ["I_x + I_y", cm4(Ix + Iy)],
          ["I_máx (I₁)", cm4(I1)],
          ["I_mín (I₂)", cm4(I2)],
          ["θp (eixo de I_máx)", `${fmt(thP)}°`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        <Idx>
          Seção em L com o canto na origem e as pernas ao longo de +x e +y; os eixos x, y e u, v passam pelo centroide (ponto ocre). No círculo, A = (I_x, I_xy) é o ponto
          de θ = 0; girar os eixos de θ leva o diâmetro de 2θ até (I_u, I_uv). Os extremos do círculo no eixo horizontal são I₁ e I₂, e ali I_uv = 0.
        </Idx>
      </p>
    </div>
  );
}
