"use client";
import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Btn, Chip, HALO, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { liquidos, pVapor, tEbulicao } from "@/lib/cristal";
import { Idx } from "@/lib/idx";

const P0 = 101.325; // kPa
const LUGARES = [
  { id: "mar", nome: "nível do mar", P: P0 },
  { id: "everest", nome: "topo do Everest", P: 34 },
  { id: "panela", nome: "panela de pressão", P: 2 * P0 },
];
type Palpite = "acima" | "igual" | "abaixo";
const TXT: Record<Palpite, string> = { acima: "acima de 100 °C", igual: "a 100 °C", abaixo: "abaixo de 100 °C" };

// gráfico P × T
const TMIN = 270;
const TMAX = 433; // 160 °C: o rótulo de 150 °C cabe inteiro
const PMAX = 260;
const W = 300;
const Hh = 170;
const sx = (T: number) => 36 + ((T - TMIN) / (TMAX - TMIN)) * (W - 46);
const sy = (P: number) => Hh - 24 - (Math.min(P, PMAX) / PMAX) * (Hh - 34);

export default function PressaoVapor() {
  const [li, setLi] = useState(0);
  const [P, setP] = useState(34);
  const [palpite, setPalpite] = useState<Palpite | null>(null);
  const l = liquidos[li];
  const T = tEbulicao(P, P0, l.Teb, l.dH);
  const certo = palpite === "abaixo";
  const curva = Array.from({ length: 61 }, (_, i) => TMIN + (i * (TMAX - TMIN)) / 60)
    .map((t) => [t, pVapor(t, P0, l.Teb, l.dH)] as const)
    .filter(([, p]) => p <= PMAX * 1.05)
    .map(([t, p], i) => `${i ? "L" : "M"}${sx(t).toFixed(1)},${sy(p).toFixed(1)}`)
    .join(" ");

  return (
    <div className="space-y-3">
      <div className="space-y-2 rounded-lg border border-hl/50 bg-hl/10 p-2 text-sm">
        <p>
          <strong>Preveja:</strong> no topo do Everest a pressão do ar é cerca de 34 kPa, um terço da do nível do mar. A água ferve…
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {(["acima", "igual", "abaixo"] as Palpite[]).map((p) => (
            <Btn key={p} disabled={palpite !== null} onClick={() => setPalpite(p)} className={cn(palpite === p && (p === "abaixo" ? "border-ok bg-ok/20" : "border-bad bg-bad/20"))}>
              {TXT[p]}
            </Btn>
          ))}
        </div>
        {palpite !== null && (
          <p className={cn("rounded p-1.5 text-xs", certo ? "bg-ok/10" : "bg-bad/10")}>
            <strong>{certo ? "Acertou." : `Não: você previu ${TXT[palpite]}.`}</strong> Um líquido ferve quando a pressão de vapor iguala a pressão externa. Com menos pressão, isso acontece numa temperatura menor: pela equação de Clausius-Clapeyron, a água ferve a cerca de {fmt(tEbulicao(34, P0, 373.15, 40700) - 273.15)} °C lá em cima.
          </p>
        )}
      </div>

      {palpite !== null && (
        <>
          <div className="flex flex-wrap gap-1">
            {liquidos.map((x, i) => (
              <Chip key={x.id} on={i === li} onClick={() => setLi(i)}>
                {x.nome}
              </Chip>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {LUGARES.map((g) => (
              <Btn key={g.id} onClick={() => setP(g.P)} className={cn(Math.abs(P - g.P) < 0.01 && "border-chem bg-chem/20")}>
                {g.nome}
              </Btn>
            ))}
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">pressão externa</span>
              <span className="shrink-0 pl-2 font-mono whitespace-nowrap">{fmt(P)} kPa</span>
            </div>
            <Slider value={[P]} min={20} max={250} step={1} onValueChange={([x]) => setP(x)} className="py-1" aria-label="pressão externa" aria-valuetext={`${fmt(P)} kPa`} />
          </div>

          <svg viewBox={`0 0 ${W} ${Hh}`} className="w-full" role="img" aria-label={`Curva de pressão de vapor do ${l.nome}`}>
            <line x1={36} y1={Hh - 24} x2={W - 8} y2={Hh - 24} className="stroke-foreground" />
            <line x1={36} y1={10} x2={36} y2={Hh - 24} className="stroke-foreground" />
            <path d={curva} fill="none" className="stroke-chem" strokeWidth={2.5} />
            <line x1={36} y1={sy(P)} x2={W - 8} y2={sy(P)} className="stroke-foreground/60" strokeDasharray="4 3" />
            {T >= TMIN && T <= TMAX && (
              <>
                <line x1={sx(T)} y1={sy(P)} x2={sx(T)} y2={Hh - 24} className="stroke-foreground/60" strokeDasharray="4 3" />
                <circle cx={sx(T)} cy={sy(P)} r={5} className="fill-foreground" />
              </>
            )}
            {[0, 50, 100, 150].map((c) => (
              <text key={c} x={sx(c + 273.15)} y={Hh - 10} textAnchor="middle" fontSize={9} className="fill-muted-foreground">
                {c} °C
              </text>
            ))}
            {[100, 200].map((p) => (
              <text key={p} x={32} y={sy(p) + 3} textAnchor="end" fontSize={9} className="fill-muted-foreground">
                {p}
              </text>
            ))}
            <text x={40} y={18} fontSize={9} className="fill-muted-foreground" {...HALO}>
              P (kPa)
            </text>
          </svg>

          <Readout
            items={[
              ["P externa", `${fmt(P)} kPa`],
              ["T de ebulição", `${fmt(T - 273.15)} °C`],
              ["ΔHvap", `${fmt(l.dH / 1000)} kJ/mol`],
              ["eb. normal", `${fmt(l.Teb - 273.15)} °C`],
            ]}
          />
          <p className="text-xs text-muted-foreground">
            <Idx>
              1/T = 1/T_eb − (R/ΔHvap) · ln(P / 101,3 kPa). A curva é a pressão de vapor do {l.nome}; o líquido ferve onde ela cruza a linha da pressão externa.
            </Idx>
          </p>
        </>
      )}
    </div>
  );
}
