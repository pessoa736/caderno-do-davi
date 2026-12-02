"use client";
import { useState } from "react";
import { HALO, Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { cn } from "@/lib/utils";

type Forma = "potencia" | "seno";

// Tudo normalizado: b = h = 1. u = x/b e v = y/h.
const BX = 34;
const BW = 276;
const BY = 214;
const BH = 176;
const ux = (u: number) => BX + u * BW;
const uy = (v: number) => BY - v * BH;

function erro(v: number, ref: number) {
  const e = (100 * (v - ref)) / ref;
  if (Math.abs(e) < 1e-9) return "0 %";
  return `${e > 0 ? "+" : "−"}${fmt(Math.abs(e), 2)} %`;
}

export default function FaixasCentroide() {
  const [forma, setForma] = useState<Forma>("potencia");
  const [n, setN] = useState(2);
  const [N, setNN] = useState(4);

  const f = (u: number) => (forma === "potencia" ? Math.pow(u, n) : Math.sin(Math.PI * u));
  const ex = forma === "potencia" ? { A: 1 / (n + 1), x: (n + 1) / (n + 2), y: (n + 1) / (2 * (2 * n + 1)) } : { A: 2 / Math.PI, x: 0.5, y: Math.PI / 8 };

  // método das faixas: altura média das duas bordas, centroide a meia largura e meia altura
  const us = Array.from({ length: N + 1 }, (_, i) => i / N);
  const fs = us.map(f);
  let A = 0;
  let Qx = 0;
  let Qy = 0;
  const faixas: { i: number; hm: number; xm: number }[] = [];
  for (let i = 0; i < N; i++) {
    const hm = (fs[i] + fs[i + 1]) / 2;
    const dA = hm / N;
    const xm = (us[i] + us[i + 1]) / 2;
    A += dA;
    Qy += dA * xm;
    Qx += (dA * hm) / 2;
    faixas.push({ i, hm, xm });
  }
  const xS = Qy / A;
  const yS = Qx / A;

  const curva = Array.from({ length: 101 }, (_, i) => `${ux(i / 100)},${uy(f(i / 100))}`).join(" ");

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 330 240" className="mx-auto w-full max-w-md">
        <line x1={BX} y1={BY} x2={BX + BW + 8} y2={BY} className="stroke-border" />
        <line x1={BX} y1={BY + 4} x2={BX} y2={uy(1) - 8} className="stroke-border" />
        <text x={BX + BW - 4} y={BY + 14} className="fill-muted-foreground text-[10px]">
          b
        </text>
        <text x={BX - 12} y={uy(1) + 4} className="fill-muted-foreground text-[10px]">
          h
        </text>
        {faixas.map((s) => (
          <polygon
            key={s.i}
            points={`${ux(us[s.i])},${uy(0)} ${ux(us[s.i])},${uy(fs[s.i])} ${ux(us[s.i + 1])},${uy(fs[s.i + 1])} ${ux(us[s.i + 1])},${uy(0)}`}
            className="fill-stat/20 stroke-stat"
            strokeWidth={N > 25 ? 0.4 : 0.9}
          />
        ))}
        {N <= 24 && faixas.map((s) => <circle key={s.i} cx={ux(s.xm)} cy={uy(s.hm / 2)} r={1.8} className="fill-stat" />)}
        <polyline points={curva} className="fill-none stroke-foreground" strokeWidth={1.8} />
        <circle cx={ux(ex.x)} cy={uy(ex.y)} r={4.5} className="fill-ok stroke-background" strokeWidth={1} />
        <circle cx={ux(xS)} cy={uy(yS)} r={8} className="fill-none stroke-bad" strokeWidth={2} />
        <g className="text-[9px] font-bold">
          <text x={ux(ex.x) + 11} y={uy(ex.y) + 14} className="fill-ok stroke-background" {...HALO}>
            exato
          </text>
          <text x={ux(xS) - 40} y={uy(yS) - 11} className="fill-bad stroke-background" {...HALO}>
            soma
          </text>
        </g>
      </svg>
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            ["potencia", "y = h·(x/b)ⁿ"],
            ["seno", "y = h·sen(πx/b)"],
          ] as const
        ).map(([m, label]) => (
          <button key={m} onClick={() => setForma(m)} className={cn("h-10 rounded-lg border text-sm", forma === m ? "border-stat bg-stat/15 font-medium" : "hover:bg-accent")}>
            {label}
          </button>
        ))}
      </div>
      {forma === "potencia" && <Knob label="expoente n" value={n} set={setN} min={0} max={4} step={0.1} />}
      <Knob label="número de faixas N" value={N} set={setNN} min={1} max={40} step={1} />
      <Readout
        items={[
          ["A/(b·h) soma", fmt(A)],
          ["A/(b·h) exata", fmt(ex.A)],
          ["erro em A", erro(A, ex.A)],
          ["x_C/b soma", fmt(xS)],
          ["x_C/b exata", fmt(ex.x)],
          ["erro em x_C", erro(xS, ex.x)],
          ["y_C/h soma", fmt(yS)],
          ["y_C/h exata", fmt(ex.y)],
          ["erro em y_C", erro(yS, ex.y)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Valores em unidades de b e h. Cada faixa (um trapézio, como no desenho) entra na conta como um retângulo de mesma área, com altura igual à média das duas
        ordenadas das bordas; o ponto da faixa fica a meia largura e a meia altura desse retângulo (pontinhos). Curva convexa: a soma superestima a área; curva côncava:
        subestima. Dobre N e compare os erros.
      </p>
    </div>
  );
}
