"use client";
import { useState } from "react";
import { Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { Idx } from "@/lib/idx";

// Eletronegatividade de Pauling (valores usuais de tabela)
const EN: Record<string, number> = {
  H: 2.2, Li: 0.98, Be: 1.57, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98,
  Na: 0.93, Mg: 1.31, Al: 1.61, Si: 1.9, P: 2.19, S: 2.58, Cl: 3.16,
  K: 0.82, Ca: 1.0, Br: 2.96, I: 2.66, Cs: 0.79,
};
const ELS = Object.keys(EN);

function Picker({ value, set, label }: { value: string; set: (v: string) => void; label: string }) {
  return (
    <div>
      <div className="mb-1 text-xs text-muted-foreground">{label}</div>
      <div className="grid grid-cols-7 gap-1">
        {ELS.map((e) => (
          <button key={e} onClick={() => set(e)} className={cn("rounded border py-1.5 text-xs font-medium", value === e ? "border-chem bg-chem/20" : "hover:bg-accent")}>
            {e}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Eletronegatividade() {
  const [a, setA] = useState("Na");
  const [b, setB] = useState("Cl");
  const d = Math.abs(EN[a] - EN[b]);
  const ionic = 1 - Math.exp(-(d * d) / 4); // Pauling
  const kind = d < 0.4 ? "covalente apolar" : d <= 1.7 ? "covalente polar" : "predominantemente iônica";
  const neg = EN[a] >= EN[b] ? a : b;
  const pos = neg === a ? b : a;
  const MAX = 3.3;
  return (
    <div className="space-y-3">
      <Picker label="Átomo A" value={a} set={setA} />
      <Picker label="Átomo B" value={b} set={setB} />
      <svg viewBox="0 0 320 70" className="w-full">
        <rect x={10} y={10} width={(0.4 / MAX) * 300} height={20} className="fill-chem/30" />
        <rect x={10 + (0.4 / MAX) * 300} y={10} width={(1.3 / MAX) * 300} height={20} className="fill-hl/30" />
        <rect x={10 + (1.7 / MAX) * 300} y={10} width={(1.6 / MAX) * 300} height={20} className="fill-bad/30" />
        <text x={14} y={45} className="fill-muted-foreground text-[9px]">apolar</text>
        <text x={10 + (0.9 / MAX) * 300} y={45} className="fill-muted-foreground text-[9px]">polar</text>
        <text x={10 + (2.2 / MAX) * 300} y={45} className="fill-muted-foreground text-[9px]">iônica</text>
        <line x1={10 + (Math.min(d, MAX) / MAX) * 300} x2={10 + (Math.min(d, MAX) / MAX) * 300} y1={4} y2={36} className="stroke-foreground" strokeWidth={3} />
        <text x={10 + (Math.min(d, MAX) / MAX) * 300} y={62} textAnchor="middle" className="fill-foreground text-[10px] font-bold">
          Δ = {fmt(d, 2)}
        </text>
      </svg>
      {d > 0 && (
        <div className="flex items-center justify-center gap-2 font-mono text-lg">
          <span>
            {pos}
            <sup className="text-xs">δ+</sup>
          </span>
          <span className="text-xs text-muted-foreground">⟶ dipolo ⟶</span>
          <span>
            {neg}
            <sup className="text-xs">δ−</sup>
          </span>
        </div>
      )}
      <Readout
        items={[
          [`χ(${a})`, EN[a]],
          [`χ(${b})`, EN[b]],
          ["Δχ", fmt(d, 2)],
          ["caráter iônico", `${Math.round(ionic * 100)}%`],
          ["classificação", kind],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        <Idx>
          Os cortes 0,4 e 1,7 são convenções didáticas: o caráter iônico varia continuamente (estimativa de Pauling: 1 − e^(−Δχ²/4)). Contraexemplos: HF tem Δχ ≈ 1,8 e é
          molecular/covalente; AlCl₃ (Δχ ≈ 1,55) forma dímeros covalentes na fase gasosa.
        </Idx>
      </p>
    </div>
  );
}
