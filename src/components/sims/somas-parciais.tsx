"use client";
import { useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Chip, Readout, HALO } from "./controls";
import { fmt } from "@/lib/compare";
import { series, somasParciais, caminho } from "@/lib/calculo";

const W = 300;
const H = 180;
const NMAX = 10_000;
const sx = (k: number) => 30 + (Math.log10(k) / 4) * (W - 40); // eixo n em escala log: de 1 a 10 000

export default function SomasParciais() {
  const [si, setSi] = useState(0);
  const [m, setM] = useState(4); // n = 10ᵐ
  const s = series[si];
  const S = useMemo(() => somasParciais(s.termo, NMAX), [s]);
  const n = Math.round(10 ** m);
  const lo = Math.min(0, ...S.slice(1));
  const hi = Math.max(...S.slice(1), s.soma ?? 0) * 1.08;
  const sy = (v: number) => H - 18 - ((v - lo) / (hi - lo)) * (H - 30);
  const ks = Array.from({ length: 160 }, (_, i) => Math.max(1, Math.round(10 ** ((i / 159) * m))));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {series.map((x, i) => (
          <Chip key={x.id} on={i === si} onClick={() => setSi(i)}>
            {x.nome}
          </Chip>
        ))}
      </div>
      <label className="block space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">termos somados</span>
          <span className="shrink-0 pl-2 font-mono whitespace-nowrap">n = {n.toLocaleString("pt-BR")}</span>
        </div>
        <Slider value={[m]} min={0} max={4} step={0.05} onValueChange={([v]) => setM(v)} className="py-1" aria-label="termos somados" aria-valuetext={n.toLocaleString("pt-BR")} />
      </label>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Somas parciais de ${s.nome} até n = ${n}`}>
        <line x1={30} y1={H - 18} x2={W - 8} y2={H - 18} className="stroke-foreground" />
        <line x1={30} y1={8} x2={30} y2={H - 18} className="stroke-foreground" />
        {s.soma !== null && <line x1={30} y1={sy(s.soma)} x2={W - 8} y2={sy(s.soma)} className="stroke-ok" strokeDasharray="4 3" />}
        <path d={caminho(ks.map((k) => [sx(k), sy(S[k])]))} fill="none" className="stroke-calc" strokeWidth={2.2} />
        <circle cx={sx(n)} cy={sy(S[n])} r={4} className="fill-foreground" />
        {[1, 10, 100, 1000, NMAX].map((k) => (
          <text key={k} x={k === NMAX ? W : sx(k)} y={H - 5} textAnchor={k === NMAX ? "end" : "middle"} fontSize={9} className="fill-muted-foreground">
            {k.toLocaleString("pt-BR")}
          </text>
        ))}
        <text x={34} y={16} fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
          soma parcial Sₙ
        </text>
      </svg>
      <Readout
        items={[
          ["n", n.toLocaleString("pt-BR")],
          ["Sₙ", fmt(S[n], 5)],
          ["soma", s.soma === null ? "diverge" : fmt(s.soma, 5)],
          ["falta", s.soma === null ? "sem teto" : fmt(Math.abs(s.soma - S[n]))],
        ]}
      />
      <p className="text-xs text-muted-foreground">O eixo n está em escala log: cada marca é 10 vezes a anterior. A linha tracejada é a soma da série, quando ela existe.</p>
      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer select-none">Resposta do desafio</summary>
        <p className="pt-1">
          <strong>Não, fica abaixo de 10.</strong> A soma dos 10 000 primeiros termos é cerca de 9,79. Ela cresce como ln n, devagar demais para ver no papel, mas sem teto: para passar de 20 seriam precisos uns 270 milhões de termos.
        </p>
      </details>
    </div>
  );
}
