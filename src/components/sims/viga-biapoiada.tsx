"use client";
import { useState } from "react";
import { Arrow, Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { Idx } from "@/lib/idx";

export default function VigaBiapoiada() {
  const [L, setL] = useState(6);
  const [P1, setP1] = useState(20);
  const [a1, setA1] = useState(2);
  const [P2, setP2] = useState(10);
  const [a2, setA2] = useState(4.5);
  const x1 = Math.min(a1, L), x2 = Math.min(a2, L);
  // ΣM_A = 0 → RB·L − P1·a1 − P2·a2 = 0 ; ΣFy = 0 → RA = P1 + P2 − RB
  const RB = (P1 * x1 + P2 * x2) / L;
  const RA = P1 + P2 - RB;
  const loads = [
    { P: P1, a: x1 },
    { P: P2, a: x2 },
  ];
  const Mx = (x: number) => RA * x - loads.reduce((s, l) => s + (x > l.a ? l.P * (x - l.a) : 0), 0);
  const Vx = (x: number) => RA - loads.reduce((s, l) => s + (x > l.a ? l.P : 0), 0);
  const pts = [0, x1, x2, L].sort((a, b) => a - b);
  const Ms = pts.map(Mx);
  const iMax = Ms.reduce((bi, m, i) => (m > Ms[bi] ? i : bi), 0);
  const Mmax = Ms[iMax];

  const X0 = 20, X1 = 300, px = (x: number) => X0 + (x / L) * (X1 - X0);
  const BY = 70;
  const Fs = 40 / Math.max(P1, P2, RA, RB, 1);
  const mScale = 50 / Math.max(Mmax, 1);
  const vScale = 28 / Math.max(Math.abs(RA), Math.abs(RB), 1);

  // com as duas cargas perto, o nome da que está mais à esquerda vai para a esquerda da seta
  const perto = Math.abs(px(x1) - px(x2)) < 18;
  const esquerda = (i: number) => perto && (i === 0 ? x1 <= x2 : x2 < x1);

  // diagrama de esforço cortante (degraus)
  const vPath: string[] = [`M${px(0)},${215}`];
  const xs = [0, ...[x1, x2].sort((a, b) => a - b), L];
  for (let i = 0; i < xs.length - 1; i++) {
    const v = Vx((xs[i] + xs[i + 1]) / 2);
    vPath.push(`L${px(xs[i])},${215 - v * vScale}`, `L${px(xs[i + 1])},${215 - v * vScale}`);
  }
  vPath.push(`L${px(L)},215`);

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 320 250" className="w-full">
        {/* viga */}
        <rect x={X0} y={BY - 5} width={X1 - X0} height={10} className="fill-muted stroke-foreground" />
        <polygon points={`${X0},${BY + 5} ${X0 - 9},${BY + 20} ${X0 + 9},${BY + 20}`} className="fill-background stroke-foreground" />
        <circle cx={X1} cy={BY + 13} r={7} className="fill-background stroke-foreground" />
        <line x1={X1 - 12} x2={X1 + 12} y1={BY + 21} y2={BY + 21} className="stroke-foreground" />
        <text x={X0 - 4} y={BY + 32} className="fill-foreground text-[10px] font-bold">A</text>
        <text x={X1 - 4} y={BY + 32} className="fill-foreground text-[10px] font-bold">B</text>
        {loads.map((l, i) =>
          l.P > 0 ? (
            <g key={i}>
              <Arrow x1={px(l.a)} y1={BY - 8 - l.P * Fs} x2={px(l.a)} y2={BY - 6} className="text-bad" />
              <text x={px(l.a) + (esquerda(i) ? -4 : 4)} y={BY - 12 - l.P * Fs} textAnchor={esquerda(i) ? "end" : "start"} className="fill-bad text-[10px] font-bold">P{i + 1}</text>
            </g>
          ) : null,
        )}
        <Arrow x1={X0 + 14} y1={BY + 10 + RA * Fs * 0.5} x2={X0 + 14} y2={BY + 6} className="text-ok" />
        <Arrow x1={X1 - 14} y1={BY + 10 + RB * Fs * 0.5} x2={X1 - 14} y2={BY + 6} className="text-ok" />
        {/* cortante */}
        <text x={2} y={190} className="fill-muted-foreground text-[9px]">V</text>
        <line x1={X0} x2={X1} y1={215} y2={215} className="stroke-border" />
        <path d={vPath.join(" ")} className="fill-stat/20 stroke-stat" strokeWidth={1.5} />
        {/* momento fletor: positivo desenhado para baixo (lado tracionado) */}
        <text x={2} y={120} className="fill-muted-foreground text-[9px]">M</text>
        <line x1={X0} x2={X1} y1={115} y2={115} className="stroke-border" />
        <polygon points={[`${px(0)},115`, ...pts.map((x, i) => `${px(x)},${115 + Ms[i] * mScale}`), `${px(L)},115`].join(" ")} className="fill-chem/20 stroke-chem" strokeWidth={1.5} />
        {Mmax > 1e-9 && (
          <text x={Math.min(Math.max(px(pts[iMax]), 36), 284)} y={115 + Mmax * mScale + 12} textAnchor="middle" className="fill-chem text-[10px] font-bold">
            {fmt(Mmax)} kN·m
          </text>
        )}
      </svg>
      <Knob label="Vão L" value={L} set={setL} min={2} max={10} step={0.5} unit="m" />
      <Knob label="P1" value={P1} set={setP1} min={0} max={50} unit="kN" />
      <Knob label="posição de P1 (a partir de A)" value={x1} set={setA1} min={0} max={L} step={0.1} unit="m" />
      <Knob label="P2" value={P2} set={setP2} min={0} max={50} unit="kN" />
      <Knob label="posição de P2 (a partir de A)" value={x2} set={setA2} min={0} max={L} step={0.1} unit="m" />
      <Readout
        items={[
          ["R_A", `${fmt(RA)} kN`],
          ["R_B", `${fmt(RB)} kN`],
          ["R_A + R_B", `${fmt(RA + RB)} kN`],
          ["M_máx", `${fmt(Mmax)} kN·m`],
          ["em x =", `${fmt(pts[iMax])} m`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        <Idx>
          R_B sai de ΣM_A = 0 (R_A some da equação porque passa por A); R_A sai de ΣFy = 0. O momento fletor máximo ocorre onde o cortante V troca de sinal — sempre sob uma
          carga pontual.
        </Idx>
      </p>
    </div>
  );
}
