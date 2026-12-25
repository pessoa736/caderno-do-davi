"use client";
import { useState } from "react";
import { Chip, HALO, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { parametrosPatch, tokensVit } from "@/lib/dl";

const LADOS = [224, 336, 384, 448];
const PATCHES = [8, 14, 16, 32];
const REF = tokensVit(224, 16); // ViT-B/16 em 224: a referência de custo
const Q = 150; // lado do desenho
const LADO_REF = 30; // lado do quadrado da referência
const LADO_MAX = 124;

export default function PatchesVit() {
  const [lado, setLado] = useState(224);
  const [p, setP] = useState(16);
  const divide = lado % p === 0;
  const n = divide ? lado / p : 0;
  const tok = divide ? tokensVit(lado, p) : 0;
  const custo = Math.min(LADO_MAX, LADO_REF * (tok / REF));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-muted-foreground">imagem:</span>
        {LADOS.map((x) => (
          <Chip key={x} on={lado === x} onClick={() => setLado(x)}>
            {x}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-muted-foreground">patch:</span>
        {PATCHES.map((x) => (
          <Chip key={x} on={p === x} onClick={() => setP(x)}>
            {x}
            {lado % x !== 0 ? " ✗" : ""}
          </Chip>
        ))}
      </div>
      <svg viewBox={`0 0 300 ${Q + 8}`} className="w-full" role="img" aria-label="Imagem cortada em patches e tamanho relativo da matriz de atenção">
        <rect x={4} y={4} width={Q} height={Q} className="fill-hl/25 stroke-foreground/50" />
        {divide &&
          Array.from({ length: n - 1 }, (_, i) => (
            <g key={i}>
              <line x1={4 + ((i + 1) * Q) / n} x2={4 + ((i + 1) * Q) / n} y1={4} y2={4 + Q} className="stroke-foreground/40" strokeWidth={n > 30 ? 0.3 : 0.7} />
              <line y1={4 + ((i + 1) * Q) / n} y2={4 + ((i + 1) * Q) / n} x1={4} x2={4 + Q} className="stroke-foreground/40" strokeWidth={n > 30 ? 0.3 : 0.7} />
            </g>
          ))}
        {divide && (
          <>
            <text x={170} y={12} className="fill-muted-foreground text-[9px]">
              matriz de atenção (área)
            </text>
            <text x={170} y={23} className="fill-muted-foreground text-[9px]">
              tracejado: ViT-B/16 a 224
            </text>
            <rect x={170} y={30} width={custo} height={custo} className="fill-bad/30 stroke-bad" />
            <rect x={170} y={30} width={LADO_REF} height={LADO_REF} className="fill-none stroke-foreground" strokeDasharray="2 2" />
            {custo === LADO_MAX && (
              <text x={170 + LADO_MAX / 2} y={26 + LADO_MAX} textAnchor="middle" className="fill-foreground stroke-background text-[9px]" {...HALO}>
                não cabe: é bem maior
              </text>
            )}
          </>
        )}
        {!divide && (
          <text x={4 + Q / 2} y={4 + Q / 2} textAnchor="middle" className="fill-bad text-[11px]">
            {lado} não divide por {p}
          </text>
        )}
      </svg>
      <Readout
        items={
          divide
            ? [
                ["patches", `${n} × ${n} = ${n * n}`],
                ["tokens (+[CLS])", String(tok)],
                ["entradas da atenção", (tok * tok).toLocaleString("pt-BR")],
                ["× ViT-B/16 a 224", `${fmt((tok / REF) ** 2, 3)}×`],
                ["números por patch", String(p * p * 3)],
                ["projeção, d = 768", parametrosPatch(p, 3, 768).toLocaleString("pt-BR")],
              ]
            : [["patches", "—"]]
        }
      />
      <p className="text-xs text-muted-foreground">
        O quadrado vermelho cresce com o lado proporcional ao número de tokens, então a área dele é o custo da atenção comparado com o ViT-B/16 a 224 (o tracejado).
        Patch 8 a 448 vê detalhe fino, mas gera 3 137 tokens: a matriz fica mais de 250 vezes maior.
      </p>
    </div>
  );
}
