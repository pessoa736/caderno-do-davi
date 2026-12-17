"use client";
import { useState } from "react";
import { Chip, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { parametrosPatch, tokensVit } from "@/lib/dl";

const LADOS = [224, 336, 384, 448];
const PATCHES = [8, 14, 16, 32];
const REF = tokensVit(224, 16); // ViT-B/16 em 224: a referência de custo
const Q = 150; // lado do desenho

export default function PatchesVit() {
  const [lado, setLado] = useState(224);
  const [p, setP] = useState(16);
  const divide = lado % p === 0;
  const n = divide ? lado / p : 0;
  const tok = divide ? tokensVit(lado, p) : 0;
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
            <text x={170} y={20} className="fill-muted-foreground text-[9px]">
              matriz de atenção (área)
            </text>
            <rect x={170} y={26} width={36} height={36} className="fill-none stroke-foreground/50" strokeDasharray="2 2" />
            <text x={170} y={72} className="fill-muted-foreground text-[8px]">
              ViT-B/16 a 224
            </text>
            {(() => {
              const s = Math.min(120, 36 * (tok / REF));
              return (
                <>
                  <rect x={214} y={26} width={s} height={s} className="fill-bad/30 stroke-bad" />
                  {s >= 120 && (
                    <text x={216} y={140} className="fill-bad text-[8px]">
                      cortado: maior que o desenho
                    </text>
                  )}
                </>
              );
            })()}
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
