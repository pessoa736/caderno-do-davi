"use client";
import { useState } from "react";
import { Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { cn } from "@/lib/utils";

interface Sp {
  f: string;
  c: number;
  M: number; // g/mol
}
const RX: { name: string; r: [Sp, Sp]; p: Sp[] }[] = [
  { name: "2 H₂ + O₂ → 2 H₂O", r: [{ f: "H₂", c: 2, M: 2.016 }, { f: "O₂", c: 1, M: 31.998 }], p: [{ f: "H₂O", c: 2, M: 18.015 }] },
  { name: "N₂ + 3 H₂ → 2 NH₃", r: [{ f: "N₂", c: 1, M: 28.014 }, { f: "H₂", c: 3, M: 2.016 }], p: [{ f: "NH₃", c: 2, M: 17.031 }] },
  {
    name: "CH₄ + 2 O₂ → CO₂ + 2 H₂O",
    r: [{ f: "CH₄", c: 1, M: 16.043 }, { f: "O₂", c: 2, M: 31.998 }],
    p: [{ f: "CO₂", c: 1, M: 44.009 }, { f: "H₂O", c: 2, M: 18.015 }],
  },
];

function Bar({ label, before, after, max, tone }: { label: string; before: number; after: number; max: number; tone: string }) {
  return (
    <div className="space-y-0.5">
      <div className="flex justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className="font-mono">
          {fmt(before)} → <strong>{fmt(after)}</strong> mol
        </span>
      </div>
      <div className="relative h-3 overflow-hidden rounded bg-muted">
        <div className="absolute inset-y-0 left-0 bg-foreground/15" style={{ width: `${(before / max) * 100}%` }} />
        <div className={cn("absolute inset-y-0 left-0 transition-all", tone)} style={{ width: `${(after / max) * 100}%` }} />
      </div>
    </div>
  );
}

export default function ReagenteLimitante() {
  const [k, setK] = useState(0);
  const [na, setNa] = useState(4);
  const [nb, setNb] = useState(3);
  const rx = RX[k];
  const [A, B] = rx.r;
  const xiA = na / A.c;
  const xiB = nb / B.c;
  const xi = Math.min(xiA, xiB); // grau de avanço
  const lim = xiA === xiB ? "nenhum (proporção estequiométrica)" : xiA < xiB ? A.f : B.f;
  const leftA = na - A.c * xi;
  const leftB = nb - B.c * xi;
  const prods = rx.p.map((p) => ({ ...p, n: p.c * xi }));
  const max = Math.max(na, nb, ...prods.map((p) => p.n), 1);
  const massIn = na * A.M + nb * B.M;
  const massOut = leftA * A.M + leftB * B.M + prods.reduce((s, p) => s + p.n * p.M, 0);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {RX.map((r, i) => (
          <button key={r.name} onClick={() => setK(i)} className={cn("rounded-full border px-2.5 py-1 text-xs", i === k ? "border-chem bg-chem/20" : "hover:bg-accent")}>
            {r.name}
          </button>
        ))}
      </div>
      <Knob label={`n(${A.f}) inicial`} value={na} set={setNa} min={0} max={10} step={0.25} unit="mol" />
      <Knob label={`n(${B.f}) inicial`} value={nb} set={setNb} min={0} max={10} step={0.25} unit="mol" />
      <div className="space-y-2">
        <Bar label={A.f} before={na} after={leftA} max={max} tone="bg-chem" />
        <Bar label={B.f} before={nb} after={leftB} max={max} tone="bg-chem" />
        {prods.map((p) => (
          <Bar key={p.f} label={p.f} before={0} after={p.n} max={max} tone="bg-stat" />
        ))}
      </div>
      <Readout
        items={[
          ["limitante", lim],
          ["ξ = min(n/ν)", `${fmt(xi)} mol`],
          [`${A.f}: n/ν`, fmt(xiA)],
          [`${B.f}: n/ν`, fmt(xiB)],
          ["massa antes", `${fmt(massIn, 4)} g`],
          ["massa depois", `${fmt(massOut, 4)} g`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        O limitante não é o reagente com menos mols, e sim o de menor razão n/ν (mols ÷ coeficiente). A massa total se conserva (Lavoisier) mesmo quando sobra reagente.
      </p>
    </div>
  );
}
