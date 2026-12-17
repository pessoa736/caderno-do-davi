"use client";
import { useState } from "react";
import { Arrow, HALO, Knob, Readout, rad } from "./controls";
import { fmt } from "@/lib/compare";
import { atencao, entropiaBits } from "@/lib/dl";

// cinco tokens com chaves em 2D; o valor de cada token é a própria chave, para a saída cair no mesmo desenho
const TOKENS = [
  { nome: "gato", ang: 30, r: 1 },
  { nome: "subiu", ang: 95, r: 0.9 },
  { nome: "telhado", ang: 160, r: 1 },
  { nome: "o", ang: 250, r: 0.6 },
  { nome: "no", ang: 310, r: 0.7 },
];
const K = TOKENS.map((t) => [t.r * Math.cos(rad(t.ang)), t.r * Math.sin(rad(t.ang))]);

const W = 300;
const C = 100; // centro do círculo (folga à esquerda para o rótulo "telhado")
const R = 62;
const px = (v: number[]) => [C + R * v[0], C - R * v[1]] as const;

export default function Atencao2d() {
  const [ang, setAng] = useState(40);
  const [nit, setNit] = useState(1.5);
  const q = [nit * Math.cos(rad(ang)), nit * Math.sin(rad(ang))];
  const { escores, pesos, saida } = atencao(q, K, K);
  const maior = pesos.indexOf(Math.max(...pesos));
  const [qx, qy] = px([Math.cos(rad(ang)), Math.sin(rad(ang))]);
  const [sx, sy] = px(saida);
  const BX = 196;
  const BW = W - BX - 4;
  return (
    <div className="space-y-3">
      <Knob label="direção da consulta q" value={ang} set={setAng} min={0} max={359} step={1} unit="°" />
      <Knob label="nitidez (tamanho de q)" value={nit} set={setNit} min={0.2} max={6} step={0.1} />
      <svg viewBox={`0 0 ${W} 186`} className="w-full" role="img" aria-label="Chaves dos tokens, consulta e saída da atenção, com os pesos em barras">
        <circle cx={C} cy={C} r={R} className="fill-none stroke-muted-foreground/30" strokeDasharray="3 3" />
        {K.map((k, i) => {
          const [x, y] = px(k);
          return (
            <g key={i}>
              <Arrow x1={C} y1={C} x2={x} y2={y} w={1 + 4 * pesos[i]} className={i === maior ? "text-hl" : "text-foreground/45"} />
              <text x={C + (R + 12) * Math.cos(rad(TOKENS[i].ang)) * TOKENS[i].r} y={C - (R + 12) * Math.sin(rad(TOKENS[i].ang)) * TOKENS[i].r + 3} textAnchor="middle" className="fill-foreground stroke-background text-[10px]" {...HALO}>
                {TOKENS[i].nome}
              </text>
            </g>
          );
        })}
        <Arrow x1={C} y1={C} x2={qx} y2={qy} className="text-bad" w={2} />
        <circle cx={sx} cy={sy} r={4} className="fill-ok stroke-background" strokeWidth={1.5} />
        <text x={4} y={182} className="fill-muted-foreground text-[9px]">
          vermelho: q · verde: saída Σ αᵢvᵢ
        </text>
        {TOKENS.map((t, i) => (
          <g key={t.nome} transform={`translate(${BX} ${14 + i * 32})`}>
            <text x={0} y={0} className="fill-foreground text-[10px]">
              {t.nome}
            </text>
            <rect x={0} y={4} width={BW} height={12} className="fill-muted" />
            <rect x={0} y={4} width={BW * pesos[i]} height={12} className={i === maior ? "fill-hl" : "fill-foreground/45"} />
            <text x={BW} y={0} textAnchor="end" className="fill-foreground font-mono text-[10px]">
              {fmt(100 * pesos[i], 3)} %
            </text>
          </g>
        ))}
      </svg>
      <Readout
        items={[
          ["mais peso", TOKENS[maior].nome],
          ["seu escore", fmt(escores[maior], 3)],
          ["entropia", `${fmt(entropiaBits(pesos), 3)} bits`],
          ["soma dos pesos", fmt(pesos.reduce((a, b) => a + b, 0), 4)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Escore = q·k/√2. Uma chave que aponta para o mesmo lado da consulta ganha escore alto; uma oposta, negativo. A entropia vai de 0 (todo o peso num token) a
        log₂ 5 ≈ 2,32 bits (todos iguais). Nitidez alta faz o papel de escores grandes: a softmax concentra, que é o que acontece sem a divisão por √dₖ.
      </p>
    </div>
  );
}
