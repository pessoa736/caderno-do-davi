"use client";
import { useState } from "react";
import { Chip, Knob, Readout, HALO } from "./controls";
import { fmt } from "@/lib/compare";
import { recorrencias, iterar, caminho } from "@/lib/calculo";

const W = 240;
const GW = 300;
const GH = 90;

export default function TeiaRecorrencia() {
  const [ri, setRi] = useState(0);
  const [a1, setA1] = useState(recorrencias[0].a1);
  const [r, setR] = useState(2.8);
  const [n, setN] = useState(12);
  const rc = recorrencias[ri];
  const [j0, j1] = rc.janela;
  const s = (v: number) => 12 + ((v - j0) / (j1 - j0)) * (W - 20); // mesma escala nos dois eixos
  const sy = (v: number) => W - 12 - ((v - j0) / (j1 - j0)) * (W - 20);
  const a = iterar(rc, r, n, a1);
  const L = rc.L(r);
  const gL = L === null ? NaN : Math.abs((rc.g(L + 1e-6, r) - rc.g(L - 1e-6, r)) / 2e-6);
  // teia: sobe até a curva, vai na horizontal até a diagonal, repete
  const teia: [number, number][] = [[s(a[0]), sy(j0)]];
  for (let k = 0; k < a.length - 1; k++) teia.push([s(a[k]), sy(a[k + 1])], [s(a[k + 1]), sy(a[k + 1])]);
  const XS = Array.from({ length: 121 }, (_, i) => j0 + ((j1 - j0) * i) / 120);
  const escolhe = (i: number) => {
    setRi(i);
    setA1(recorrencias[i].a1);
  };
  const gx = (k: number) => 24 + (k / Math.max(1, n - 1)) * (GW - 32);
  const gy = (v: number) => GH - 8 - ((v - j0) / (j1 - j0)) * (GH - 16);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {recorrencias.map((x, i) => (
          <Chip key={x.id} on={i === ri} onClick={() => escolhe(i)}>
            aₙ₊₁ = {x.nome}
          </Chip>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Knob label="primeiro termo a₁" value={a1} set={setA1} min={j0} max={j1} step={(j1 - j0) / 100} />
        <Knob label="termos" value={n} set={setN} min={1} max={40} />
        {rc.id === "log" && <Knob label="parâmetro r" value={r} set={setR} min={0.5} max={3.9} step={0.05} />}
      </div>
      <svg viewBox={`0 0 ${W} ${W}`} className="mx-auto w-full max-w-sm" role="img" aria-label={`Diagrama de teia de aₙ₊₁ = ${rc.nome}: a curva, a diagonal y = x e os ${n} primeiros termos`}>
        <defs>
          <clipPath id="teia-janela">
            <rect x={12} y={4} width={W - 20} height={W - 16} />
          </clipPath>
        </defs>
        <line x1={12} y1={sy(j0)} x2={W - 8} y2={sy(j0)} className="stroke-foreground/60" />
        <line x1={12} y1={sy(j0)} x2={12} y2={4} className="stroke-foreground/60" />
        <line x1={s(j0)} y1={sy(j0)} x2={s(j1)} y2={sy(j1)} className="stroke-foreground/40" strokeDasharray="4 3" />
        <g clipPath="url(#teia-janela)">
          <path d={caminho(XS.map((x) => [s(x), sy(rc.g(x, r))]))} fill="none" className="stroke-calc" strokeWidth={2.2} />
          <path d={caminho(teia)} fill="none" className="stroke-hl" strokeWidth={1.4} />
        </g>
        {L !== null && <circle cx={s(L)} cy={sy(L)} r={4} className="fill-ok" />}
        <circle cx={s(a[0])} cy={sy(j0)} r={3.5} className="fill-hl" />
        <text x={W - 10} y={sy(j1) + 14} textAnchor="end" fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
          y = x
        </text>
        <text x={16} y={14} fontSize={9} className="fill-calc stroke-background" {...HALO}>
          y = {rc.nome.replaceAll("aₙ", "x")}
        </text>
      </svg>
      <svg viewBox={`0 0 ${GW} ${GH}`} className="w-full" role="img" aria-label="Os termos aₙ em função de n">
        {L !== null && <line x1={24} x2={GW - 8} y1={gy(L)} y2={gy(L)} className="stroke-ok" strokeDasharray="4 3" />}
        <path d={caminho(a.map((v, k) => [gx(k), gy(v)]))} fill="none" className="stroke-foreground/40" />
        {a.map((v, k) => (
          <circle key={k} cx={gx(k)} cy={gy(v)} r={2.2} className="fill-foreground" />
        ))}
        <text x={20} y={GH - 4} textAnchor="end" fontSize={9} className="fill-muted-foreground">
          n
        </text>
      </svg>
      <Readout
        items={[
          [`termo ${n}`, fmt(a[n - 1], 6)],
          ["L", L === null ? "não converge" : fmt(L, 6)],
          ["|aₙ − L|", L === null ? "—" : fmt(Math.abs(a[n - 1] - L))],
          ["|g′(L)|", Number.isNaN(gL) ? "—" : fmt(gL, 3)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Do ponto ocre, suba até a curva y = g(x): a altura é o próximo termo. Ande na horizontal até a diagonal y = x para usar esse termo de novo, e repita. Onde a
        curva cruza a diagonal, g(L) = L: é o candidato a limite. Se |g′(L)| &lt; 1 a teia se fecha nele, em escada (g′ &gt; 0) ou em espiral (g′ &lt; 0). Na logística,
        passe r de 3: |g′(L)| fica maior que 1 e os termos passam a oscilar entre dois valores.
      </p>
    </div>
  );
}
