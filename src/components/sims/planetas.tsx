"use client";
import { useState } from "react";
import { Btn, Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { planetas } from "@/lib/cts";

const W = 300;
const R = 15;
const RICOS = 0.2;

export default function Planetas() {
  const [adocao, setAdocao] = useState(0);
  const [padrao, setPadrao] = useState(5);
  const n = planetas(adocao / 100, padrao, RICOS);
  const inteiros = Math.floor(n);
  const frac = n - inteiros;
  const total = Math.ceil(n - 1e-9);
  // curva: Terras necessárias × adoção, de 0 a 100 %
  const GH = 90;
  const maxN = planetas(1, 10, RICOS);
  const gx = (a: number) => 30 + (a / 100) * (W - 38);
  const gy = (v: number) => GH - 12 - ((v - 1) / (maxN - 1)) * (GH - 22);
  const curva = Array.from({ length: 51 }, (_, i) => `${i ? "L" : "M"}${gx(i * 2).toFixed(1)},${gy(planetas((i * 2) / 100, padrao, RICOS)).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-3">
      <Knob label="parte do resto do mundo que passa a consumir como os ricos" value={adocao} set={setAdocao} min={0} max={100} step={5} unit="%" />
      <Knob label="quantas vezes os ricos consomem mais que o resto" value={padrao} set={setPadrao} min={2} max={10} step={1} unit="×" />
      <div className="flex flex-wrap gap-1.5">
        <Btn onClick={() => setAdocao(0)}>Hoje</Btn>
        <Btn onClick={() => setAdocao(50)}>Metade alcança</Btn>
        <Btn onClick={() => setAdocao(100)}>Todos alcançam</Btn>
      </div>
      <svg viewBox={`0 0 ${W} ${2 * R + 30}`} className="w-full" role="img" aria-label={`O consumo precisaria de ${fmt(n, 3)} Terras de hoje`}>
        <defs>
          <clipPath id="planeta-frac">
            <rect x={4 + inteiros * (2 * R + 6)} y={0} width={2 * R * frac} height={2 * R + 8} />
          </clipPath>
        </defs>
        {Array.from({ length: Math.max(total, 1) }, (_, i) => {
          const cx = 4 + R + i * (2 * R + 6);
          return (
            <g key={i}>
              <circle cx={cx} cy={R + 4} r={R} className="fill-none stroke-foreground/40" strokeWidth={1.5} strokeDasharray={i >= 1 ? "3 2" : undefined} />
              {i < inteiros && <circle cx={cx} cy={R + 4} r={R} className={i === 0 ? "fill-ok" : "fill-bad/70"} />}
              {i === inteiros && frac > 1e-9 && <circle cx={cx} cy={R + 4} r={R} clipPath="url(#planeta-frac)" className="fill-bad/70" />}
            </g>
          );
        })}
        <text x={0} y={2 * R + 24} className="fill-foreground text-[11px]">
          {fmt(n, 3)} {Math.abs(n - 1) < 1e-9 ? "Terra" : "Terras"} de hoje
        </text>
      </svg>
      <svg viewBox={`0 0 ${W} ${GH}`} className="w-full" role="img" aria-label="Terras necessárias conforme mais gente alcança o padrão dos ricos">
        <line x1={30} x2={W - 8} y1={gy(1)} y2={gy(1)} className="stroke-ok" strokeDasharray="4 3" />
        <text x={26} y={gy(1) + 3} textAnchor="end" className="fill-ok text-[9px]">
          1
        </text>
        <text x={26} y={gy(maxN) + 3} textAnchor="end" className="fill-muted-foreground text-[9px]">
          {fmt(maxN, 2)}
        </text>
        <path d={curva} fill="none" className="stroke-bad" strokeWidth={2} />
        <circle cx={gx(adocao)} cy={gy(n)} r={4} className="fill-bad" />
        <text x={30} y={GH - 1} className="fill-muted-foreground text-[9px]">
          ninguém alcança
        </text>
        <text x={W - 8} y={GH - 1} textAnchor="end" className="fill-muted-foreground text-[9px]">
          todos alcançam
        </text>
      </svg>
      <Readout
        items={[
          ["Terras de hoje", fmt(n, 3)],
          ["ricos", `${RICOS * 100} % da população`],
          ["consumo dos ricos", `${fmt((100 * RICOS * padrao) / (RICOS * padrao + 1 - RICOS), 3)} % do total hoje`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Mundo de brinquedo: 20 % da população consome várias vezes mais que o resto, e hoje o consumo total vale 1 Terra (verde). Leve o resto do mundo ao padrão dos ricos
        e conte as Terras. É o argumento de Lisboa, com Gandhi: se a Inglaterra precisou dos recursos do planeta, quantos planetas a Índia precisaria? Para ele, o
        desenvolvimento é aristocrático: só poucos podem realizá-lo. Números fictícios.
      </p>
    </div>
  );
}
