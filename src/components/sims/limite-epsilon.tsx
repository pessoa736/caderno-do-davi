"use client";
import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Chip, Readout, HALO } from "./controls";
import { fmt } from "@/lib/compare";
import { sequencias, nParaEps } from "@/lib/calculo";

const W = 300;
const H = 180;
const NV = 120; // termos desenhados

export default function LimiteEpsilon() {
  const [si, setSi] = useState(1);
  const [k, setK] = useState(2); // ε = 10⁻ᵏ: o controle anda em potências de 10
  const s = sequencias[si];
  const eps = 10 ** -k;
  const N = nParaEps(s, eps);
  const termos = Array.from({ length: NV }, (_, i) => s.a(i + 1));
  const amp = Math.max(...termos.map((a) => Math.abs(a - s.L))) * 1.1;
  const sx = (n: number) => 28 + ((n - 1) / (NV - 1)) * (W - 36);
  const sy = (v: number) => H / 2 - ((v - s.L) / amp) * (H / 2 - 12);
  const faixa = Math.max(1, sy(s.L - eps) - sy(s.L + eps));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {sequencias.map((x, i) => (
          <Chip key={x.id} on={i === si} onClick={() => setSi(i)}>
            {x.nome}
          </Chip>
        ))}
      </div>
      <label className="block space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">tolerância ε</span>
          <span className="shrink-0 pl-2 font-mono whitespace-nowrap">{fmt(eps)}</span>
        </div>
        <Slider value={[k]} min={0.3} max={3} step={0.1} onValueChange={([v]) => setK(v)} className="py-1" aria-label="tolerância ε" aria-valuetext={fmt(eps)} />
      </label>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Primeiros ${NV} termos de ${s.nome} e a faixa de largura ε em volta do limite`}>
        <rect x={28} y={sy(s.L + eps)} width={W - 36} height={faixa} className="fill-hl" fillOpacity={0.35} />
        <line x1={28} y1={sy(s.L)} x2={W - 8} y2={sy(s.L)} className="stroke-foreground/60" strokeDasharray="4 3" />
        <line x1={28} y1={8} x2={28} y2={H - 8} className="stroke-foreground" />
        {termos.map((a, i) => (
          <circle key={i} cx={sx(i + 1)} cy={sy(a)} r={1.8} className={Math.abs(a - s.L) < eps ? "fill-foreground" : "fill-bad"} />
        ))}
        {N !== null && N >= 1 && N <= NV && <line x1={sx(N)} y1={8} x2={sx(N)} y2={H - 8} className="stroke-bad" strokeDasharray="3 3" />}
        <text x={24} y={sy(s.L) + 3} textAnchor="end" fontSize={9} className="fill-muted-foreground">
          L
        </text>
        <text x={W - 8} y={H - 2} textAnchor="end" fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
          n = {NV}
        </text>
      </svg>
      <Readout
        items={[
          ["L", fmt(s.L, 4)],
          ["ε", fmt(eps)],
          ["N", N === null ? "> 100 000" : String(N)],
          ["no gráfico", N !== null && N > NV ? "N fora" : "N visível"],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Pontos vermelhos estão fora da faixa L ± ε; a linha tracejada vertical marca N, o último termo fora. Diminua ε: a faixa estreita e o N cresce, mas para essas
        sequências sempre existe.
      </p>
      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer select-none">Resposta do desafio</summary>
        <p className="pt-1">
          <strong>N &gt; 100.</strong> |aₙ − 0| = 1/n, e 1/n &lt; 0,01 quando n &gt; 100. É isso que a definição pede: para cada ε existe um N, e depois dele nenhum termo sai da faixa.
        </p>
      </details>
    </div>
  );
}
