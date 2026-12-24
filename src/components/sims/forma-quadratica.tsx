"use client";
import { useState } from "react";
import { Btn, Knob, Readout, rad } from "./controls";
import { MapaCampo } from "./campo";
import { fmt } from "@/lib/compare";
import { classifica, caminho } from "@/lib/calculo";
import { Idx } from "@/lib/idx";

const W = 240;
const L = 2;
const sx = (x: number) => ((x + L) / (2 * L)) * W;
const sy = (y: number) => W - ((y + L) / (2 * L)) * W;
const GW = 300;
const GH = 100;
const COR = { mínimo: "text-ok", máximo: "text-bad", sela: "text-hl", inconclusivo: "text-muted-foreground" } as const;

export default function FormaQuadratica() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [c, setC] = useState(1);
  const f = (x: number, y: number) => a * x * x + b * x * y + c * y * y;
  const { D, tipo } = classifica(a, b, c);
  // f no círculo unitário: o sinal em cada direção decide o tipo
  const anel = Array.from({ length: 73 }, (_, i) => f(Math.cos(rad(i * 5)), Math.sin(rad(i * 5))));
  const m = Math.max(1, ...anel.map(Math.abs));
  const gx = (t: number) => 8 + (t / 360) * (GW - 16);
  const gy = (v: number) => GH / 2 - (v / m) * (GH / 2 - 8);
  const pre = (x: number, y: number, z: number) => () => {
    setA(x);
    setB(y);
    setC(z);
  };

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-3">
        <Knob label="a (de ax²)" value={a} set={setA} min={-3} max={3} step={0.5} />
        <Knob label="b (de bxy)" value={b} set={setB} min={-4} max={4} step={0.5} />
        <Knob label="c (de cy²)" value={c} set={setC} min={-3} max={3} step={0.5} />
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Btn onClick={pre(1, 0, 1)}>Tigela</Btn>
        <Btn onClick={pre(-1, 0, -2)}>Morro</Btn>
        <Btn onClick={pre(1, 0, -1)}>Sela</Btn>
        <Btn onClick={pre(1, 4, 1.5)}>D &lt; 0 com f_xx, f_yy &gt; 0</Btn>
        <Btn onClick={pre(1, 2, 1)}>Calha (D = 0)</Btn>
      </div>
      <svg viewBox={`0 0 ${W} ${W}`} className="mx-auto w-full max-w-sm" role="img" aria-label={`Mapa de f = ax² + bxy + cy²: ponto crítico na origem do tipo ${tipo}`}>
        <MapaCampo f={f} x0={-L} x1={L} y0={-L} y1={L} sx={sx} sy={sy} />
        <circle cx={sx(0)} cy={sy(0)} r={sx(1) - sx(0)} fill="none" className="stroke-foreground/50" strokeDasharray="3 3" />
        <circle cx={sx(0)} cy={sy(0)} r={5} className={`fill-current ${COR[tipo]}`} />
      </svg>
      <svg viewBox={`0 0 ${GW} ${GH}`} className="w-full" role="img" aria-label="Valor de f em cada direção, no círculo tracejado de raio 1">
        <line x1={8} x2={GW - 8} y1={gy(0)} y2={gy(0)} className="stroke-foreground/60" />
        <path d={caminho(anel.map((v, i) => [gx(i * 5), gy(v)]))} fill="none" className="stroke-calc" strokeWidth={2} />
        <text x={8} y={GH - 2} fontSize={9} className="fill-muted-foreground">
          direção 0°
        </text>
        <text x={GW - 8} y={GH - 2} textAnchor="end" fontSize={9} className="fill-muted-foreground">
          360°
        </text>
      </svg>
      <Readout
        items={[
          ["f_xx", fmt(2 * a)],
          ["f_yy", fmt(2 * c)],
          ["f_xy", fmt(b)],
          ["D", fmt(D)],
          ["origem", tipo],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        <Idx>
          Perto de um ponto crítico, toda função lisa se parece com uma destas: o polinômio de Taylor de 2ª ordem é ax² + bxy + cy². O gráfico de baixo dá f em cada
          direção, no círculo de raio 1. Tudo acima de zero: mínimo; tudo abaixo: máximo; dos dois lados: sela. D = f_xx·f_yy − f_xy² = 4ac − b² resume isso sem desenhar.
          Com D = 0 a curva encosta em zero numa direção, e os termos de ordem maior é que decidem.
        </Idx>
      </p>
    </div>
  );
}
