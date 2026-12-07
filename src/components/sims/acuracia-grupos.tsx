"use client";
import { useState } from "react";
import { Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { acuracia } from "@/lib/cts";

const W = 300;
const X0 = 70;
const BW = W - X0 - 8;
const MAXE = 0.4;

export default function AcuraciaGrupos() {
  const [tr, setTr] = useState(10);
  const [te, setTe] = useState(10);
  const r = acuracia(tr / 100, te / 100);
  const comp = (y: number, nome: string, p: number) => (
    <g transform={`translate(0 ${y})`}>
      <text x={0} y={13} className="fill-foreground text-[11px]">
        {nome}
      </text>
      <rect x={X0} y={2} width={BW * (1 - p)} height={16} className="fill-foreground/50" />
      <rect x={X0 + BW * (1 - p)} y={2} width={BW * p} height={16} className="fill-hl" />
    </g>
  );
  const erro = (y: number, nome: string, e: number, cls: string) => (
    <g transform={`translate(0 ${y})`}>
      <text x={0} y={13} className="fill-foreground text-[11px]">
        {nome}
      </text>
      <rect x={X0} y={2} width={BW} height={16} className="fill-muted" />
      <rect x={X0} y={2} width={(BW * e) / MAXE} height={16} className={cls} />
      <text x={X0 + (BW * e) / MAXE + 3} y={14} className="fill-foreground font-mono text-[11px]">
        {fmt(100 * e, 2)} %
      </text>
    </g>
  );

  return (
    <div className="space-y-3">
      <Knob label="grupo 2 nos dados de treino" value={tr} set={setTr} min={5} max={50} step={1} unit="%" />
      <Knob label="grupo 2 na base de teste (a que gera o número anunciado)" value={te} set={setTe} min={5} max={50} step={1} unit="%" />
      <svg viewBox={`0 0 ${W} 142`} className="w-full" role="img" aria-label="Composição das bases de treino e de teste e taxa de erro de cada grupo">
        <text x={0} y={10} className="fill-muted-foreground text-[10px]">
          quem está nos dados (cinza: grupo 1; ocre: grupo 2)
        </text>
        {comp(14, "treino", tr / 100)}
        {comp(36, "teste", te / 100)}
        <text x={0} y={76} className="fill-muted-foreground text-[10px]">
          taxa de erro de cada grupo
        </text>
        {erro(80, "grupo 1", r.e1, "fill-foreground/50")}
        {erro(102, "grupo 2", r.e2, "fill-bad")}
        <text x={0} y={138} className="fill-foreground text-[11px]">
          anunciado: {fmt(100 * r.anunciada, 3)} % de acerto
        </text>
      </svg>
      <Readout
        items={[
          ["anunciada", `${fmt(100 * r.anunciada, 3)} %`],
          ["população 50/50", `${fmt(100 * r.populacao, 3)} %`],
          ["erro grupo 2", `${fmt(100 * r.e2, 3)} %`],
          ["erro 2 ÷ erro 1", `${fmt(r.e2 / r.e1, 2)}×`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Modelo ilustrativo: o erro de um grupo cai quando ele tem mais exemplos no treino. Mexa só no teste e veja o número anunciado mudar sem o sistema mudar nada.
        Mexa no treino e veja o erro do grupo 2 cair. Por isso a auditoria separa a métrica por grupo, em vez de reportar só a média.
      </p>
    </div>
  );
}
