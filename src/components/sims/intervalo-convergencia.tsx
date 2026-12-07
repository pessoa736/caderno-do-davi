"use client";
import { useState } from "react";
import { Btn, Chip, Knob, Readout, HALO } from "./controls";
import { fmt } from "@/lib/compare";
import { seriesPotencia, somasPotencia, convergeEm, caminho } from "@/lib/calculo";

const W = 300;
const X = 2.5; // reta de −2,5 a 2,5
const sx = (x: number) => 14 + ((x + X) / (2 * X)) * (W - 28);
const GH = 130;
const TETO = 8; // somas parciais além disso saem do gráfico

export default function IntervaloConvergencia() {
  const [si, setSi] = useState(1);
  const [x, setX] = useState(-1);
  const [n, setN] = useState(30);
  const sp = seriesPotencia[si];
  const S = somasPotencia(sp, x, n);
  const conv = convergeEm(sp, x);
  const extremo = Math.abs(Math.abs(x) - sp.R) < 1e-9;
  const soma = conv && sp.soma ? sp.soma(x) : null;
  const vis = S.slice(1).filter((v) => Math.abs(v) <= TETO);
  const lo = Math.min(0, soma ?? 0, ...vis);
  const hi = Math.max(1, soma ?? 0, ...vis);
  const gy = (v: number) => GH - 14 - ((v - lo) / (hi - lo)) * (GH - 24);
  const gx = (k: number) => 26 + ((k - 1) / Math.max(1, n - 1)) * (W - 34);
  const R = Math.min(sp.R, X);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {seriesPotencia.map((s, i) => (
          <Chip key={s.id} on={i === si} onClick={() => setSi(i)}>
            {s.nome}
          </Chip>
        ))}
      </div>
      <Knob label="x" value={x} set={setX} min={-X} max={X} step={0.05} />
      <div className="flex flex-wrap gap-1.5">
        <Btn onClick={() => setX(-sp.R)}>x = −R</Btn>
        <Btn onClick={() => setX(sp.R / 2)}>x = R/2</Btn>
        <Btn onClick={() => setX(sp.R)}>x = R</Btn>
        <Btn onClick={() => setX(Math.min(X, sp.R * 1.2))}>um pouco fora</Btn>
      </div>
      <Knob label="termos somados" value={n} set={setN} min={1} max={80} />
      <svg viewBox={`0 0 ${W} 50`} className="w-full" role="img" aria-label={`Intervalo de convergência de ${sp.nome}: raio ${sp.R}, e o x escolhido`}>
        <line x1={14} x2={W - 14} y1={24} y2={24} className="stroke-foreground/60" />
        <rect x={sx(-R)} y={19} width={sx(R) - sx(-R)} height={10} className="fill-ok" fillOpacity={0.35} />
        {[-sp.R, sp.R].map((e, i) => (
          <circle key={i} cx={sx(e)} cy={24} r={4.5} strokeWidth={2} className={(i === 0 ? sp.esq : sp.dir) ? "fill-ok stroke-ok" : "fill-background stroke-ok"} />
        ))}
        {[-2, -1, 0, 1, 2].map((t) => (
          <text key={t} x={sx(t)} y={44} textAnchor="middle" fontSize={9} className="fill-muted-foreground">
            {t}
          </text>
        ))}
        <path d={`M${sx(x)},16 l-5,-9 h10 Z`} className={conv ? "fill-foreground" : "fill-bad"} />
      </svg>
      <svg viewBox={`0 0 ${W} ${GH}`} className="w-full" role="img" aria-label={`Somas parciais de ${sp.nome} em x = ${fmt(x)}`}>
        <defs>
          <clipPath id="potencia-janela">
            <rect x={26} y={4} width={W - 30} height={GH - 14} />
          </clipPath>
        </defs>
        <line x1={26} x2={W - 8} y1={gy(0)} y2={gy(0)} className="stroke-foreground/50" />
        {soma !== null && <line x1={26} x2={W - 8} y1={gy(soma)} y2={gy(soma)} className="stroke-ok" strokeDasharray="4 3" />}
        <g clipPath="url(#potencia-janela)">
          <path d={caminho(S.slice(1).map((v, k) => [gx(k + 1), gy(Math.abs(v) > 10 * TETO ? NaN : v)]))} fill="none" className={conv ? "stroke-ok" : "stroke-bad"} strokeWidth={1.6} />
          {S.slice(1).map((v, k) => (Math.abs(v) <= TETO ? <circle key={k} cx={gx(k + 1)} cy={gy(v)} r={1.8} className={conv ? "fill-ok" : "fill-bad"} /> : null))}
        </g>
        <text x={30} y={12} fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
          soma parcial Sₖ(x), k = 1 a {n}
        </text>
      </svg>
      <Readout
        items={[
          ["raio R", fmt(sp.R)],
          ["|x|/R", fmt(Math.abs(x) / sp.R, 3)],
          ["em x", conv ? (extremo ? "converge (extremo)" : "converge") : extremo ? "diverge (extremo)" : "diverge"],
          [`S${n === 1 ? "₁" : "ₖ"}`, Math.abs(S[n]) < 1e6 ? fmt(S[n], 5) : "enorme"],
          ["soma", soma === null ? (conv ? "sem fórmula simples" : "—") : fmt(soma, 5)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        A faixa verde é o intervalo de convergência; bolinha cheia no extremo quer dizer que a série converge ali, vazia, que diverge. O teste da razão dá o raio
        (converge se |x|/R &lt; 1, diverge se &gt; 1), mas nada diz nos extremos: cada um pede um teste próprio. Em Σ xⁿ/n, o x = −1 dá a harmônica alternada (converge) e
        o x = 1, a harmônica (diverge, devagar: aumente os termos e veja a linha subir sem parar).
      </p>
    </div>
  );
}
