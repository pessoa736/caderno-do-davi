"use client";
import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Btn, Chip, Readout } from "./controls";
import { fmt, sci } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { fracIonizada, ionAprox, solucao } from "@/lib/acidobase";

interface Subst {
  id: string;
  nome: string;
  tipo: "acido" | "base";
  K: number; // Ka ou Kb; Infinity = forte
  eq: string;
  nota: string;
}

const SUBS: Subst[] = [
  { id: "hcl", nome: "HCl", tipo: "acido", K: Infinity, eq: "HCl → H⁺ + Cl⁻", nota: "Ácido forte: ioniza por completo, [H⁺] = C₀." },
  { id: "hf", nome: "HF", tipo: "acido", K: 6.8e-4, eq: "HF ⇌ H⁺ + F⁻", nota: "Ka = 6,8 × 10⁻⁴: fraco, mas o mais forte dos fracos daqui." },
  { id: "hac", nome: "CH₃COOH", tipo: "acido", K: 1.8e-5, eq: "CH₃COOH ⇌ H⁺ + CH₃COO⁻", nota: "Ka = 1,8 × 10⁻⁵: o ácido do vinagre." },
  { id: "hcn", nome: "HCN", tipo: "acido", K: 4.9e-10, eq: "HCN ⇌ H⁺ + CN⁻", nota: "Ka = 4,9 × 10⁻¹⁰: fraquíssimo." },
  { id: "naoh", nome: "NaOH", tipo: "base", K: Infinity, eq: "NaOH → Na⁺ + OH⁻", nota: "Base forte: ioniza por completo, [OH⁻] = C₀." },
  { id: "nh3", nome: "NH₃", tipo: "base", K: 1.8e-5, eq: "NH₃ + H₂O ⇌ NH₄⁺ + OH⁻", nota: "Kb = 1,8 × 10⁻⁵: base fraca." },
];

const V_MIN = -6;
const V_MAX = 0;
const pos = (pH: number) => `${Math.max(0, Math.min(100, (pH / 14) * 100))}%`;

export default function PhAcidoFraco() {
  const [i, setI] = useState(2); // começa no ácido acético
  const [v, setV] = useState(-1); // log₁₀ C₀
  const s = SUBS[i];
  const c = Math.pow(10, v);
  const forte = !Number.isFinite(s.K);
  const r = solucao(s.tipo, c, s.K);
  const ref = solucao(s.tipo, c, Infinity); // mesma C₀, se fosse forte
  const frac = fracIonizada(c, s.K);
  const aprox = forte ? NaN : ionAprox(c, s.K) / c;
  const falha = !forte && aprox >= 0.05;
  const kNome = s.tipo === "acido" ? "Ka" : "Kb";
  const ion = s.tipo === "acido" ? "H⁺" : "OH⁻";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {SUBS.map((x, k) => (
          <Chip key={x.id} on={k === i} onClick={() => setI(k)}>
            {x.nome}
            {!Number.isFinite(x.K) ? " (forte)" : ""}
          </Chip>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        <span className="font-mono">{s.eq}</span>. {s.nota}
      </p>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">concentração inicial C₀</span>
          <span className="shrink-0 pl-2 font-mono whitespace-nowrap">{sci(c, 2)} mol/L</span>
        </div>
        <Slider value={[v]} min={V_MIN} max={V_MAX} step={0.05} onValueChange={([x]) => setV(x)} className="py-1" aria-label="concentração inicial C₀" aria-valuetext={`${sci(c, 2)} mol/L`} />
        <div className="grid grid-cols-2 gap-1.5">
          <Btn disabled={v <= V_MIN + 1e-9} onClick={() => setV(Math.max(V_MIN, Math.round((v - 1) * 100) / 100))}>
            diluir 10×
          </Btn>
          <Btn disabled={v >= V_MAX - 1e-9} onClick={() => setV(Math.min(V_MAX, Math.round((v + 1) * 100) / 100))}>
            concentrar 10×
          </Btn>
        </div>
      </div>

      <div className="space-y-1">
        <div className="relative h-6 rounded bg-gradient-to-r from-bad/40 via-hl/25 to-ok/40">
          <div className="absolute inset-y-0 w-px bg-foreground/50" style={{ left: pos(7) }} />
          {!forte && <div className="absolute top-0.5 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-dashed border-foreground/70" style={{ left: pos(ref.pH) }} />}
          <div className="absolute top-0 h-6 w-1.5 -translate-x-1/2 rounded bg-foreground transition-all duration-300" style={{ left: pos(r.pH) }} />
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>0 · ácido</span>
          <span>7 · neutro</span>
          <span>14 · básico</span>
        </div>
        {!forte && <p className="text-[11px] text-muted-foreground">Barra cheia: pH da solução. Círculo tracejado: pH que esta mesma concentração teria se fosse {s.tipo === "acido" ? "ácido forte" : "base forte"}.</p>}
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="font-medium">{forte ? "ionização" : "moléculas ionizadas"}</span>
          <span className="font-mono">{fmt(frac * 100)} %</span>
        </div>
        <div className="h-3 overflow-hidden rounded bg-muted">
          <div className="h-full bg-chem transition-all duration-300" style={{ width: `${frac > 0 ? Math.max(1, frac * 100) : 0}%` }} />
        </div>
      </div>

      <Readout
        items={[
          ["pH", fmt(r.pH)],
          ["pOH", fmt(r.pOH)],
          ["[H⁺]", sci(r.H, 3)],
          ["[OH⁻]", sci(r.OH, 3)],
          [kNome, forte ? "—" : sci(s.K, 2)],
          ["x/C₀ aprox.", forte ? "—" : `${fmt(aprox * 100)} %`],
        ]}
      />
      <p className="text-[11px] text-muted-foreground">[H⁺] e [OH⁻] em mol/L.</p>

      {!forte && (
        <p className={cn("rounded-lg border p-2 text-xs", falha ? "border-bad/60 bg-bad/10" : "border-ok/60 bg-ok/10")}>
          Aproximação x = √({kNome} · C₀) dá x / C₀ = {fmt(aprox * 100)} %: {falha ? "passa de 5 %, então ela falha. Resolva a equação do 2º grau." : "fica abaixo de 5 %, então ela vale."}
        </p>
      )}
      {c < 1e-6 && <p className="rounded-lg border border-hl/50 bg-hl/10 p-2 text-xs">Em concentração tão baixa a água ({ion} de 10⁻⁷ mol/L) passa a contar: o pH não chega nem perto de {s.tipo === "acido" ? "−log C₀" : "14 + log C₀"}.</p>}
    </div>
  );
}
