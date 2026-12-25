"use client";
import { useState } from "react";
import { Chip, Knob, Readout, HALO } from "./controls";
import { fmt } from "@/lib/compare";
import { funcoesTaylor, taylor, caminho } from "@/lib/calculo";

const W = 300;
const H = 200;
const X = 3; // janela x de −3 a 3
const Y = 3;
const sx = (x: number) => 10 + ((x + X) / (2 * X)) * (W - 20);
const sy = (y: number) => H / 2 - (y / Y) * (H / 2 - 8);
const XS = Array.from({ length: 241 }, (_, i) => -X + (i * 2 * X) / 240);
const X0 = 1.5; // ponto onde o erro é medido

export default function TaylorRaio() {
  const [fi, setFi] = useState(2);
  const [n, setN] = useState(6);
  const F = funcoesTaylor[fi];
  // fora da janela vira NaN: o caminho é cortado em vez de riscar o gráfico de cima a baixo
  const corta = (y: number) => (Math.abs(y) <= 2 * Y ? y : NaN);
  const p = (x: number) => taylor(F, n, x);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {funcoesTaylor.map((x, i) => (
          <Chip key={x.id} on={i === fi} onClick={() => setFi(i)}>
            {x.nome}
          </Chip>
        ))}
      </div>
      <Knob label="grau do polinômio" value={n} set={setN} min={0} max={20} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${F.nome} e o polinômio de Taylor de grau ${n} em torno de 0`}>
        <defs>
          <clipPath id="taylor-janela">
            <rect x={10} y={8} width={W - 20} height={H - 16} />
          </clipPath>
        </defs>
        {Number.isFinite(F.raio) && <rect x={sx(-F.raio)} y={8} width={sx(F.raio) - sx(-F.raio)} height={H - 16} className="fill-ok" fillOpacity={0.12} />}
        <line x1={10} y1={sy(0)} x2={W - 10} y2={sy(0)} className="stroke-foreground/50" />
        <line x1={sx(0)} y1={8} x2={sx(0)} y2={H - 8} className="stroke-foreground/50" />
        <line x1={sx(X0)} y1={8} x2={sx(X0)} y2={H - 8} className="stroke-foreground/40" strokeDasharray="3 3" />
        <g clipPath="url(#taylor-janela)">
          <path d={caminho(XS.map((x) => [sx(x), sy(corta(F.f(x)))]))} fill="none" className="stroke-foreground" strokeWidth={2.2} />
          <path d={caminho(XS.map((x) => [sx(x), sy(corta(p(x)))]))} fill="none" className="stroke-bad" strokeWidth={2} strokeDasharray="5 3" />
        </g>
        {[-2, -1, 1, 2].map((x) => (
          <text key={x} x={sx(x)} y={sy(0) + 11} textAnchor="middle" fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
            {x}
          </text>
        ))}
        <text x={14} y={18} fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
          contínua: f · tracejada: Pₙ · faixa: onde a série converge
        </text>
      </svg>
      <Readout
        items={[
          ["f(1,5)", fmt(F.f(X0), 4)],
          [`P${n}(1,5)`, fmt(p(X0), 4)],
          ["erro", fmt(Math.abs(F.f(X0) - p(X0)))],
          ["raio", Number.isFinite(F.raio) ? fmt(F.raio) : "∞"],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Dentro da faixa, subir o grau cola a curva tracejada na contínua. Fora dela, não adianta: para sen x e eˣ a faixa é a reta toda.
      </p>
      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer select-none">Resposta do desafio</summary>
        <p className="pt-1">
          <strong>Não, piora cada vez mais.</strong> A série 1 − x² + x⁴ − … só converge para |x| &lt; 1. Em x = 1,5 os termos crescem como 2,25ᵏ, e cada grau a mais afasta o polinômio da função, mesmo ela sendo suave na reta toda.
        </p>
      </details>
    </div>
  );
}
