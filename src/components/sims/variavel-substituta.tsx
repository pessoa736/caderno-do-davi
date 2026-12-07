"use client";
import { useState } from "react";
import { Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { substituta } from "@/lib/cts";

const TX = 0.4;
const TY = 0.1;
const C = 12; // passo da grade de pontos

/** 100 pessoas de um grupo: as primeiras nX moram no bairro X. Preenchido = aprovado. */
function Grade({ ox, nX, titulo }: { ox: number; nX: number; titulo: string }) {
  const apX = Math.round(nX * TX);
  const apY = Math.round((100 - nX) * TY);
  return (
    <g transform={`translate(${ox} 0)`}>
      <text x={0} y={10} className="fill-foreground text-[11px] font-semibold">
        {titulo}
      </text>
      {Array.from({ length: 100 }, (_, i) => {
        const emX = i < nX;
        const aprovado = emX ? i < apX : i - nX < apY;
        return (
          <circle
            key={i}
            cx={6 + (i % 10) * C}
            cy={22 + Math.floor(i / 10) * C}
            r={4.3}
            strokeWidth={1.6}
            className={emX ? (aprovado ? "fill-hl stroke-hl" : "fill-none stroke-hl") : aprovado ? "fill-foreground/70 stroke-foreground/70" : "fill-none stroke-foreground/40"}
          />
        );
      })}
    </g>
  );
}

export default function VariavelSubstituta() {
  const [seg, setSeg] = useState(60);
  const r = substituta(seg / 100, TX, TY);

  return (
    <div className="space-y-3">
      <Knob label="segregação entre os bairros" value={seg} set={setSeg} min={0} max={100} step={5} unit="%" />
      <svg viewBox="0 0 270 146" className="mx-auto w-full max-w-sm" role="img" aria-label="Cem pessoas de cada grupo, coloridas pelo bairro; preenchidas são as aprovadas">
        <Grade ox={4} nX={Math.round(100 * r.xA)} titulo="grupo A" />
        <Grade ox={146} nX={Math.round(100 * r.xB)} titulo="grupo B" />
      </svg>
      <Readout
        items={[
          ["A no bairro X", `${fmt(100 * r.xA, 3)} %`],
          ["B no bairro X", `${fmt(100 * r.xB, 3)} %`],
          ["aprovação A", `${fmt(100 * r.a, 3)} %`],
          ["aprovação B", `${fmt(100 * r.b, 3)} %`],
          ["B ÷ A", fmt(r.razao, 3)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Ocre: mora no bairro X; cinza: bairro Y. Bolinha cheia: aprovado. O modelo aprendeu do histórico de contratações a aprovar 40 % no bairro X e 10 % no Y, e
        trata todo mundo igual dentro de cada bairro. Com segregação 0 os bairros têm a mesma mistura dos dois grupos e as taxas se igualam. Dados fictícios.
      </p>
    </div>
  );
}
