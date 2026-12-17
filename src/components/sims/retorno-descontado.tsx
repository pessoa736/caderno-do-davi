"use client";
import { useState } from "react";
import { Chip, Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { retorno } from "@/lib/dl";

const CENARIOS = [
  { id: "constante", nome: "+1 em todo passo", r: Array.from({ length: 20 }, () => 1) },
  { id: "fim", nome: "+10 só no 20º passo", r: Array.from({ length: 20 }, (_, t) => (t === 19 ? 10 : 0)) },
  { id: "custo", nome: "−1 agora, +5 no 6º", r: [-1, 0, 0, 0, 0, 5] },
];
const W = 300;
const H = 150;

export default function RetornoDescontado() {
  const [c, setC] = useState(1);
  const [g, setG] = useState(0.9);
  const r = CENARIOS[c].r;
  const Y0 = r.some((v) => v < 0) ? 80 : 130; // linha do zero: sem recompensa negativa, o gráfico usa a altura toda
  const G = retorno(r, g);
  const mx = Math.max(...r.map(Math.abs));
  const bw = (W - 20) / r.length;
  const sy = (v: number) => (v / mx) * (Y0 === 80 ? 60 : 108);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {CENARIOS.map((x, i) => (
          <Chip key={x.id} on={c === i} onClick={() => setC(i)}>
            {x.nome}
          </Chip>
        ))}
      </div>
      <Knob label="desconto γ" value={g} set={setG} min={0} max={0.99} step={0.01} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Recompensa de cada passo e quanto ela vale descontada">
        <line x1={10} x2={W - 10} y1={Y0} y2={Y0} className="stroke-muted-foreground/50" />
        {r.map((v, t) => {
          const x = 10 + t * bw;
          const dv = g ** t * v;
          return (
            <g key={t}>
              <rect x={x + 1} y={v >= 0 ? Y0 - sy(v) : Y0} width={bw - 2} height={Math.abs(sy(v))} className="fill-none stroke-foreground/40" strokeDasharray="2 2" />
              <rect x={x + 1} y={dv >= 0 ? Y0 - sy(dv) : Y0} width={bw - 2} height={Math.abs(sy(dv))} className={dv >= 0 ? "fill-ok/70" : "fill-bad/70"} />
              {(r.length <= 6 || t % 5 === 4 || t === 0) && (
                <text x={x + bw / 2} y={H - 4} textAnchor="middle" className="fill-muted-foreground text-[9px]">
                  {t + 1}
                </text>
              )}
            </g>
          );
        })}
        <text x={10} y={12} className="fill-muted-foreground text-[9px]">
          tracejado: recompensa; cheio: γᵗ·recompensa (o que entra em G)
        </text>
      </svg>
      <Readout
        items={[
          ["G", fmt(G, 4)],
          ["sem desconto", fmt(r.reduce((a, b) => a + b, 0), 4)],
          ["horizonte 1/(1−γ)", g < 1 ? fmt(1 / (1 - g), 3) : "∞"],
          [`peso do passo ${r.length}`, fmt(g ** (r.length - 1), 3)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        A primeira recompensa entra inteira (γ⁰ = 1); a do passo t + 1, multiplicada por γᵗ. No cenário de custo, γ ≈ 0,72 é o ponto em que pagar 1 agora para ganhar 5
        depois deixa de valer a pena: abaixo dele G fica negativo.
      </p>
    </div>
  );
}
