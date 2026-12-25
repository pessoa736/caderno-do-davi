"use client";
import { useState } from "react";
import { Btn, Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { dimensoes, normalizar, ranking, regioes, type Dimensao } from "@/lib/cts";

const COR: Record<Dimensao, string> = { renda: "fill-foreground/70", vida: "fill-ok", escola: "fill-hl", voz: "fill-bad/70" };
const LEG: Record<Dimensao, string> = { renda: "bg-foreground/70", vida: "bg-ok", escola: "bg-hl", voz: "bg-bad/70" };
const W = 300;
const X0 = 62;
const BW = W - X0 - 40; // sobra para "0,749" à direita da barra

export default function PesosDesenvolvimento() {
  const [p, setP] = useState<Record<Dimensao, number>>({ renda: 1, vida: 1, escola: 1, voz: 1 });
  const soma = dimensoes.reduce((s, d) => s + p[d.id], 0);
  const rk = ranking(p);
  const set = (d: Dimensao) => (v: number) => setP({ ...p, [d]: v });

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <caption className="pb-1 text-left text-muted-foreground">Dados fictícios</caption>
          <thead>
            <tr className="text-muted-foreground">
              <th className="text-left font-normal" />
              {dimensoes.map((d) => (
                <th key={d.id} className="px-1 text-right font-normal">
                  {d.nome.split(" ")[0]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="font-mono">
            {regioes.map((r) => (
              <tr key={r.id}>
                <td>{r.nome}</td>
                <td className="px-1 text-right">{r.renda.toLocaleString("pt-BR")}</td>
                <td className="px-1 text-right">{r.vida}</td>
                <td className="px-1 text-right">{r.escola}%</td>
                <td className="px-1 text-right">{r.voz}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {dimensoes.map((d) => (
          <Knob key={d.id} label={`peso: ${d.nome}`} value={p[d.id]} set={set(d.id)} min={0} max={5} step={1} />
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Btn onClick={() => setP({ renda: 1, vida: 0, escola: 0, voz: 0 })}>Só renda (olhar do PIB)</Btn>
        <Btn onClick={() => setP({ renda: 1, vida: 1, escola: 1, voz: 1 })}>Pesos iguais</Btn>
        <Btn onClick={() => setP({ renda: 0, vida: 1, escola: 1, voz: 1 })}>Sem renda</Btn>
      </div>
      <svg viewBox={`0 0 ${W} ${rk.length * 30 + 6}`} className="w-full" role="img" aria-label="Nota de cada região, da maior para a menor, com a parte que vem de cada dimensão">
        {rk.map(({ r, nota }, i) => {
          const n = normalizar(r);
          let x = X0;
          return (
            <g key={r.id} transform={`translate(0 ${i * 30 + 4})`}>
              <text x={0} y={15} className="fill-foreground text-[11px]">
                {i + 1}º {r.nome}
              </text>
              <rect x={X0} y={2} width={BW} height={18} className="fill-muted" />
              {soma > 0 &&
                dimensoes.map((d) => {
                  const w = (BW * p[d.id] * n[d.id]) / soma;
                  const el = <rect key={d.id} x={x} y={2} width={w} height={18} className={COR[d.id]} />;
                  x += w;
                  return el;
                })}
              <text x={X0 + BW + 4} y={15} className="fill-foreground font-mono text-[11px]">
                {fmt(nota, 2)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {dimensoes.map((d) => (
          <span key={d.id} className="flex items-center gap-1">
            <span className={`inline-block size-2.5 rounded-sm ${LEG[d.id]}`} /> {d.nome}
          </span>
        ))}
      </div>
      <Readout
        items={[
          ["1º lugar", rk[0].r.nome],
          ["último", rk[rk.length - 1].r.nome],
          ["peso da renda", soma > 0 ? `${fmt((100 * p.renda) / soma, 2)} %` : "—"],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Cada barra é a nota da região, de 0 a 1: a média ponderada das quatro dimensões, cada uma levada para a escala de 0 a 1 (a renda em escala logarítmica). Os pedaços coloridos mostram de onde vem a nota.
        Mude os pesos e veja a ordem trocar: não há um índice único e neutro, como Sen insiste.
      </p>
    </div>
  );
}
