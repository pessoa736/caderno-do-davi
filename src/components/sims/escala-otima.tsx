"use client";
import { useState } from "react";
import { Btn, Readout } from "./controls";
import { Slider } from "@/components/ui/slider";
import { fmt } from "@/lib/compare";
import { custoUnitario, geracoes, melhorGeracao } from "@/lib/cts";

const W = 300;
const H = 170;
const X0 = 30;
const QMIN = 1;
const QMAX = 1000;
const CMAX = 40;
const sx = (q: number) => X0 + (Math.log10(q / QMIN) / Math.log10(QMAX / QMIN)) * (W - X0 - 8);
const sy = (c: number) => H - 18 - (c / CMAX) * (H - 30);
const COR = ["stroke-foreground/35", "stroke-foreground/60", "stroke-hl", "stroke-bad"];
const FILL = ["fill-foreground/35", "fill-foreground/60", "fill-hl", "fill-bad"];
const BG = ["bg-foreground/35", "bg-foreground/60", "bg-hl", "bg-bad"];

export default function EscalaOtima() {
  // o volume vive em log10, para o controle andar igual de 1 a 1000
  const [lq, setLq] = useState(Math.log10(5));
  const q = Math.round(10 ** lq);
  const melhor = melhorGeracao(q);
  const nova = geracoes[geracoes.length - 1];
  const cNova = custoUnitario(nova, q);
  const cMelhor = custoUnitario(melhor, q);
  const cGrande = custoUnitario(nova, QMAX);
  const curva = (g: (typeof geracoes)[number]) =>
    Array.from({ length: 61 }, (_, i) => {
      const qq = 10 ** ((3 * i) / 60);
      return `${i ? "L" : "M"}${sx(qq).toFixed(1)},${sy(custoUnitario(g, qq)).toFixed(1)}`;
    }).join(" ");

  return (
    <div className="space-y-3">
      <label className="block space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">quanto o empreendimento produz</span>
          <span className="shrink-0 pl-2 font-mono whitespace-nowrap">{q} un./semana</span>
        </div>
        <Slider value={[lq]} min={0} max={3} step={0.01} onValueChange={([v]) => setLq(v)} className="py-1" aria-label="quanto o empreendimento produz" aria-valuetext={`${q} unidades por semana`} />
      </label>
      <div className="flex flex-wrap gap-1.5">
        <Btn onClick={() => setLq(Math.log10(5))}>Cooperativa (5)</Btn>
        <Btn onClick={() => setLq(Math.log10(60))}>Média (60)</Btn>
        <Btn onClick={() => setLq(3)}>Grande empresa (1000)</Btn>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Custo por unidade de cada geração de tecnologia conforme o volume produzido">
        {[0, 10, 20, 30, 40].map((c) => (
          <text key={c} x={X0 - 4} y={sy(c) + 3} textAnchor="end" className="fill-muted-foreground text-[9px]">
            {c}
          </text>
        ))}
        {[1, 10, 100, 1000].map((v) => (
          <text key={v} x={sx(v)} y={H - 4} textAnchor={v === 1000 ? "end" : "middle"} className="fill-muted-foreground text-[9px]">
            {v}
          </text>
        ))}
        <defs>
          <clipPath id="escala-area">
            <rect x={X0} y={sy(CMAX)} width={W - X0} height={sy(0) - sy(CMAX) + 1} />
          </clipPath>
        </defs>
        {geracoes.map((g, i) => (
          <path key={g.g} clipPath="url(#escala-area)" d={curva(g)} fill="none" className={COR[i]} strokeWidth={g.g === melhor.g ? 3 : 1.6} />
        ))}
        <line x1={sx(q)} x2={sx(q)} y1={12} y2={H - 18} className="stroke-foreground/40" strokeDasharray="3 3" />
        {geracoes.map((g, i) => (
          <circle key={g.g} clipPath="url(#escala-area)" cx={sx(q)} cy={sy(custoUnitario(g, q))} r={g.g === melhor.g ? 4.5 : 3} className={FILL[i]} />
        ))}
        <text x={X0} y={9} className="fill-muted-foreground text-[9px]">
          custo por unidade (mil R$) × volume (un./semana, escala log)
        </text>
      </svg>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {geracoes.map((g, i) => (
          <span key={g.g} className="flex items-center gap-1">
            <span className={`inline-block h-1 w-4 rounded ${BG[i]}`} /> geração {g.g}
            {g.g === 4 ? " (estado da arte)" : g.g === 1 ? " (a mais antiga)" : ""}
          </span>
        ))}
      </div>
      <Readout
        items={[
          ["melhor aqui", `geração ${melhor.g}`],
          ["custo/un.", `${fmt(cMelhor, 3)} mil`],
          ["de ponta/un.", `${fmt(cNova, 3)} mil`],
          ["grande/un.", `${fmt(cGrande, 3)} mil`],
          ["desvantagem", `${fmt(cMelhor / cGrande, 3)}×`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        “Custo/un.” é o da geração mais barata no seu volume; “de ponta”, o da geração 4; “grande”, o da geração 4 numa empresa de 1000 por semana. Cada geração custa mais para instalar e gasta menos por unidade, então só compensa em volume cada vez maior: é a escala ótima sempre crescente da TC. Em 5
        unidades por semana, o estado da arte custa cerca de dez vezes mais por unidade que a tecnologia antiga, e mesmo a melhor escolha fica bem atrás da grande
        empresa. Dagnino: não existe fábrica de automóveis no estado da arte para 5 unidades por semana. “De ponta” quer dizer adequada a certos fins, e não melhor
        para todos. Números fictícios.
      </p>
    </div>
  );
}
