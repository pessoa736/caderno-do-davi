"use client";
import { useState } from "react";
import { Btn, Chip, HALO, Knob, Readout } from "./controls";
import { descida, perdas1d } from "@/lib/dl";
import { caminho } from "@/lib/calculo";
import { fmt } from "@/lib/compare";

const W = 300;
const H = 190;

export default function TreinoNeuronio() {
  const [pi, setPi] = useState(0);
  const p = perdas1d[pi];
  const [w0, setW0] = useState(p.w0);
  const [eta, setEta] = useState(p.eta);
  const [passos, setPassos] = useState(0);
  const troca = (i: number) => {
    setPi(i);
    setW0(perdas1d[i].w0);
    setEta(perdas1d[i].eta);
    setPassos(0);
  };
  const t = descida(p, w0, eta, passos);
  const w = t[t.length - 1];
  const M = p.wmax;
  const topo = p.f(-M);
  const x = (v: number) => 24 + ((v + M) / (2 * M)) * (W - 32);
  const y = (v: number) => H - 22 - (v / topo) * (H - 40);
  const curva = Array.from({ length: 161 }, (_, i) => -M + (i * 2 * M) / 160);
  const dentro = t.filter((v) => Math.abs(v) <= M);
  const fora = Math.abs(w) > M;
  const vistos = dentro.slice(-40);
  const g = p.g(w);
  const vale = p.id === "vale";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {perdas1d.map((k, i) => (
          <Chip key={k.id} on={i === pi} onClick={() => troca(i)}>
            {k.nome}
          </Chip>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Perda ${p.nome} em função do peso, com ${passos} passos da descida do gradiente`}>
        <line x1={24} x2={W - 8} y1={y(0)} y2={y(0)} className="stroke-foreground/50" />
        <path d={caminho(curva.map((v) => [x(v), y(p.f(v))]))} fill="none" className="stroke-foreground" strokeWidth={2} />
        {vistos.length > 1 && <path d={caminho(vistos.map((v) => [x(v), y(p.f(v))]))} fill="none" className="stroke-hl" strokeWidth={1.4} strokeDasharray="4 3" />}
        {vistos.map((v, i) => (
          <circle key={i} cx={x(v)} cy={y(p.f(v))} r={i === vistos.length - 1 && !fora ? 6 : 3} className={i === vistos.length - 1 && !fora ? "fill-bad" : "fill-hl"} />
        ))}
        {[-M, 0, M].map((v) => (
          <text key={v} x={x(v)} y={H - 8} textAnchor={v < 0 ? "start" : v > 0 ? "end" : "middle"} fontSize={10} className="fill-muted-foreground">
            {v === 0 ? "w = 0" : fmt(v)}
          </text>
        ))}
        <text x={28} y={14} fontSize={10} className="fill-muted-foreground stroke-background" {...HALO}>
          perda L(w)
        </text>
        {fora && (
          <text x={W / 2} y={34} textAnchor="middle" fontSize={11} className="fill-bad stroke-background font-semibold" {...HALO}>
            saiu do gráfico: divergiu
          </text>
        )}
      </svg>
      <div className="grid gap-2 sm:grid-cols-2">
        <Knob label="taxa de aprendizado η" value={eta} set={(v) => { setEta(v); setPassos(0); }} min={p.passo} max={p.etaMax} step={p.passo} />
        <Knob label="peso inicial w₀" value={w0} set={(v) => { setW0(v); setPassos(0); }} min={-M + (vale ? 0.5 : 1)} max={M - (vale ? 0.5 : 1)} step={vale ? 0.1 : 0.5} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => setPassos(passos + 1)} disabled={fora}>
          1 passo
        </Btn>
        <Btn onClick={() => setPassos(passos + 10)} disabled={fora}>
          10 passos
        </Btn>
        <Btn onClick={() => setPassos(0)} disabled={!passos}>
          recomeçar
        </Btn>
      </div>
      <Readout
        items={[
          ["passos", String(t.length - 1)],
          ["peso w", fmt(w, 3)],
          ["perda", fmt(p.f(w), 3)],
          ["∂L/∂w", fmt(g, 3)],
          ...(vale ? [] : ([["saída ŷ", fmt(1 / (1 + Math.exp(-w)), 3)]] as [string, string][])),
        ]}
      />
      <p className="text-xs text-muted-foreground">
        {vale
          ? "Cada passo multiplica w por 1 − 10η. Com η = 0,10 chega ao fundo num passo; entre 0,10 e 0,20 pula de um lado para o outro e ainda desce; de 0,20 em diante não converge mais."
          : "O alvo é 1 e a saída é σ(w). Em w = −4 a previsão está confiante e errada. Com a MSE a curva ali é quase plana, e o neurônio quase não anda; com a entropia cruzada a ladeira é íngreme, e ele se corrige logo. Faça 10 passos em cada uma, com a mesma taxa, e compare."}
      </p>
    </div>
  );
}
