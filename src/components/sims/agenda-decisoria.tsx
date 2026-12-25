"use client";
import { useState } from "react";
import { Btn, HALO, Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { agenda } from "@/lib/cts";

const W = 300;
const X0 = 6;
const BW = W - 12;

export default function AgendaDecisoria() {
  const [s, setS] = useState(2);
  const [x, setX] = useState(0);
  const [bi, setBi] = useState(4);
  const a = agenda(s / 100, x / 100);
  const seg = [
    { k: "c", nome: "pesquisa", w: a.c, cls: "fill-foreground/60" },
    { k: "g", nome: "governo", w: a.g, cls: "fill-foreground/35" },
    { k: "e", nome: "empresas", w: a.e, cls: "fill-foreground/15" },
    { k: "s", nome: "sociais", w: a.s, cls: "fill-ok" },
  ];
  let xx = X0;

  return (
    <div className="space-y-3">
      <Knob label="s: peso político dos movimentos sociais (força centrífuga)" value={s} set={setS} min={2} max={60} step={1} unit="%" />
      <Knob label="parte da agenda da comunidade de pesquisa conquistada para a TS (força centrípeta)" value={x} set={setX} min={0} max={60} step={1} unit="%" />
      <Knob label="orçamento total de C&T" value={bi} set={setBi} min={1} max={20} step={1} antes="R$" unit="bi" />
      <div className="flex flex-wrap gap-1.5">
        <Btn onClick={() => { setS(2); setX(0); }}>Ponto de partida (s = 2 %)</Btn>
        <Btn onClick={() => { setS(2); setX(30); }}>Só centrípeta</Btn>
        <Btn onClick={() => { setS(20); setX(0); }}>Só centrífuga</Btn>
        <Btn onClick={() => { setS(20); setX(30); }}>As duas forças</Btn>
      </div>
      <svg viewBox={`0 0 ${W} 112`} className="w-full" role="img" aria-label="Composição da agenda decisória por ator e fatia que vai para a C&T social">
        <text x={X0} y={12} className="fill-muted-foreground text-[10px]">
          agenda decisória (AD): quanto pesa cada ator
        </text>
        {seg.map((g) => {
          const w = BW * g.w;
          const el = (
            <g key={g.k}>
              <rect x={xx} y={18} width={w} height={26} className={g.cls} />
              {g.k === "c" && <rect x={xx} y={18} width={w * (x / 100)} height={26} className="fill-ok/60" />}
              {w > 22 && (
                <text x={xx + w / 2} y={35} textAnchor="middle" className="fill-foreground stroke-background text-[11px] font-semibold" {...HALO}>
                  {w > 64 ? `${g.k}: ${g.nome}` : g.k}
                </text>
              )}
            </g>
          );
          xx += w;
          return el;
        })}
        <text x={X0} y={64} className="fill-muted-foreground text-[10px]">
          fatia que vai para C&amp;T voltada à inclusão social
        </text>
        <rect x={X0} y={70} width={BW} height={18} className="fill-muted" />
        <rect x={X0} y={70} width={BW * a.social} height={18} className="fill-ok" />
        <line x1={X0 + BW * 0.02} x2={X0 + BW * 0.02} y1={66} y2={92} className="stroke-bad" strokeWidth={1.5} />
        <text x={X0 + BW * 0.02 + 3} y={104} className="fill-bad text-[10px]">
          2 %: o ponto de partida do texto
        </text>
      </svg>
      <Readout
        items={[
          ["fatia social", `${fmt(100 * a.social, 3)} %`],
          ["em reais", `${fmt(bi * a.social, 3)} bi`],
          ["s.S", `${fmt(100 * a.s, 3)} %`],
          ["da comunidade", `${fmt(100 * a.c * (x / 100), 3)} %`],
          ["c, g, e (cada)", `${fmt(100 * a.c, 3)} %`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Faixa verde: o que vai para a inclusão social. Mexa no orçamento: os reais mudam, a fatia não, porque ela depende só dos pesos. A centrífuga aumenta s e, como os pesos somam 100 %, tira peso dos outros três. A centrípeta pinta de verde
        parte da agenda da própria comunidade de pesquisa. Modelo simplificado: os 98 % restantes estão divididos igualmente entre comunidade, governo e empresas, e
        a agenda dos movimentos sociais conta inteira como TS.
      </p>
    </div>
  );
}
