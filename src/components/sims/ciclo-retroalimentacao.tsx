"use client";
import { useState } from "react";
import { Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { ciclo } from "@/lib/cts";

const N = 30;
const W = 300;
const H = 130;
const X0 = 30;
const sx = (t: number) => X0 + (t / N) * (W - X0 - 8);
const sy = (p: number) => H - 18 - ((p - 0.4) / 0.6) * (H - 30);

export default function CicloRetroalimentacao() {
  const [ini, setIni] = useState(55);
  const [k, setK] = useState(1.5);
  const [t, setT] = useState(N);
  const serie = ciclo(ini / 100, k, N);
  const d = serie.map((p, i) => `${i ? "L" : "M"}${sx(i).toFixed(1)},${sy(p).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-3">
      <Knob label="registros iniciais no bairro 1" value={ini} set={setIni} min={50} max={70} step={1} unit="%" />
      <Knob label="concentração no bairro com mais registros (k)" value={k} set={setK} min={1} max={2} step={0.1} />
      <Knob label="rodada" value={t} set={setT} min={0} max={N} step={1} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Fração das patrulhas no bairro 1 ao longo das rodadas, comparada à divisão real meio a meio">
        {[0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map((v) => (
          <text key={v} x={X0 - 4} y={sy(v) + 3} textAnchor="end" className="fill-muted-foreground text-[9px]">
            {Math.round(v * 100)}%
          </text>
        ))}
        <line x1={X0} x2={W - 8} y1={sy(0.5)} y2={sy(0.5)} className="stroke-ok" strokeWidth={1.5} strokeDasharray="4 3" />
        <text x={W - 10} y={sy(0.5) + 12} textAnchor="end" className="fill-ok text-[10px]">
          crime real: meio a meio
        </text>
        <path d={d} fill="none" className="stroke-bad" strokeWidth={2} />
        <circle cx={sx(t)} cy={sy(serie[t])} r={4} className="fill-bad" />
        <text x={X0} y={H - 4} className="fill-muted-foreground text-[9px]">
          rodada 0
        </text>
        <text x={W - 8} y={H - 4} textAnchor="end" className="fill-muted-foreground text-[9px]">
          rodada {N}
        </text>
      </svg>
      <Readout
        items={[
          ["patrulha no 1", `${fmt(100 * serie[t], 3)} %`],
          ["crime real no 1", "50 %"],
          ["rodada", String(t)],
          ["na rodada 30", `${fmt(100 * serie[N], 3)} %`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Linha vermelha: fração das patrulhas mandadas ao bairro 1. Tracejado verde: onde o crime realmente está. Modelo de brinquedo, não descreve nenhum sistema
        real: mostra por que “o sistema só segue os dados” não basta quando os dados registram onde se olhou.
      </p>
    </div>
  );
}
