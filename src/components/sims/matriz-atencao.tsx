"use client";
import { useState } from "react";
import { Chip, HALO, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { desvio, dot, matrizAtencao, pesoMaximoMedio, vetoresAleatorios } from "@/lib/dl";

const TOK = ["o", "gato", "subiu", "no", "telhado", "porque", "tinha", "medo"];
const N = TOK.length;
const DIMS = [2, 8, 32, 128, 512];
const L = 52; // margem para os rótulos
const S = 29; // lado de uma célula

export default function MatrizAtencao() {
  const [d, setD] = useState(128);
  const [escalar, setEscalar] = useState(false);
  const [causal, setCausal] = useState(false);
  // vetores aleatórios fixos por dimensão: mudar d troca os vetores, mudar os botões não
  const Q = vetoresAleatorios(N, d, 11);
  const K = vetoresAleatorios(N, d, 29);
  const A = matrizAtencao(Q, K, { escalar, causal });
  const escores = Q.flatMap((q) => K.map((k) => dot(q, k) / (escalar ? Math.sqrt(d) : 1)));
  const zerados = A.flat().filter((x) => x === 0).length;
  const W = L + N * S + 4;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-muted-foreground">dₖ:</span>
        {DIMS.map((x) => (
          <Chip key={x} on={d === x} onClick={() => setD(x)}>
            {x}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5 text-xs">
        <Chip on={escalar} onClick={() => setEscalar(!escalar)}>
          dividir por √dₖ
        </Chip>
        <Chip on={causal} onClick={() => setCausal(!causal)}>
          máscara causal
        </Chip>
      </div>
      <svg viewBox={`0 0 ${W} ${L + N * S + 4}`} className="w-full max-w-sm" role="img" aria-label="Matriz de atenção: cada linha é um token e mostra quanto ele olha para cada token">
        {TOK.map((t, i) => (
          <g key={t}>
            <text x={L - 4} y={L + i * S + S / 2 + 3} textAnchor="end" className="fill-foreground text-[10px]">
              {t}
            </text>
            <text transform={`translate(${L + i * S + S / 2 + 3} ${L - 4}) rotate(-60)`} className="fill-foreground text-[10px]">
              {t}
            </text>
          </g>
        ))}
        {A.map((linha, i) =>
          linha.map((p, j) => (
            <g key={`${i}-${j}`}>
              <rect x={L + j * S} y={L + i * S} width={S - 1} height={S - 1} className={causal && j > i ? "fill-muted" : "fill-hl"} fillOpacity={causal && j > i ? 1 : 0.08 + 0.92 * p} />
              {!(causal && j > i) && (
                <text x={L + j * S + S / 2} y={L + i * S + S / 2 + 3} textAnchor="middle" className="fill-foreground stroke-background font-mono text-[9px]" {...HALO}>
                  {Math.round(100 * p)}
                </text>
              )}
            </g>
          )),
        )}
      </svg>
      <Readout
        items={[
          ["desvio dos escores", fmt(desvio(escores), 3)],
          ["peso máx. médio", `${fmt(100 * pesoMaximoMedio(A), 3)} %`],
          ["soma da linha 1", fmt(A[0].reduce((a, b) => a + b, 0), 4)],
          ["pares zerados", String(zerados)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Números em %: a linha i diz quanto o token i olha para cada coluna. Q e K são aleatórios, só para ver a escala: sem a divisão, o desvio dos escores cresce como
        √dₖ, e com dₖ = 512 quase toda linha vira um 100 e o resto perto de 0 (a softmax saturou). Com a máscara, o triângulo de cima zera: {N}·{N + 1}/2 ={" "}
        {(N * (N + 1)) / 2} pares sobram.
      </p>
    </div>
  );
}
