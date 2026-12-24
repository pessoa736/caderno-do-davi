"use client";
import { useMemo, useState } from "react";
import { Chip, Knob, Readout, HALO } from "./controls";
import { fmt } from "@/lib/compare";
import { integralP, caminho } from "@/lib/calculo";
import { Idx, IdxSvg } from "@/lib/idx";

const W = 300;
const H = 150;
const NB = 10; // barras desenhadas
const sx = (x: number) => 24 + ((x - 1) / NB) * (W - 32); // x de 1 a 11
const sy = (v: number) => H - 16 - v * (H - 26); // altura de 0 a 1
const GH = 120;
const MAXM = 6; // N até 10⁶
const gx = (m: number) => 24 + (m / MAXM) * (W - 32);

export default function TesteIntegral() {
  const [p, setP] = useState(2);
  const [lado, setLado] = useState<"cima" | "baixo">("cima");
  const [m, setM] = useState(2);
  const N = Math.round(10 ** m);
  // S_N em 121 pontos de N = 10^0 a 10^6, somando uma vez só
  const curva = useMemo(() => {
    const alvo = Array.from({ length: 121 }, (_, i) => Math.round(10 ** ((i / 120) * MAXM)));
    const out: [number, number][] = [];
    let s = 0;
    let k = 0;
    for (let n = 1; n <= 10 ** MAXM && k < alvo.length; n++) {
      s += n ** -p;
      while (k < alvo.length && alvo[k] === n) out.push([alvo[k++], s]);
    }
    return out;
  }, [p]);
  const exato = useMemo(() => {
    let s = 0;
    for (let n = N; n >= 1; n--) s += n ** -p;
    return s;
  }, [N, p]);
  const inf = integralP(p, 1, N + 1);
  const sup = 1 + integralP(p, 1, N);
  const limite = p > 1 ? 1 + 1 / (p - 1) : Infinity;
  const topo = Math.max(...curva.map((c) => 1 + integralP(p, 1, c[0]))) * 1.05;
  const gy = (v: number) => GH - 14 - (v / topo) * (GH - 22);
  const XS = Array.from({ length: 121 }, (_, i) => 1 + (i / 120) * NB);

  return (
    <div className="space-y-3">
      <Knob label="expoente p da série Σ 1/nᵖ" value={p} set={setP} min={0.5} max={3} step={0.1} />
      <div className="flex flex-wrap gap-1">
        <Chip on={lado === "cima"} onClick={() => setLado("cima")}>
          retângulos por cima da curva
        </Chip>
        <Chip on={lado === "baixo"} onClick={() => setLado("baixo")}>
          retângulos por baixo da curva
        </Chip>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Os termos 1/nᵖ como retângulos de base 1 e a curva 1/xᵖ, com p = ${fmt(p)}`}>
        {Array.from({ length: NB }, (_, i) => {
          const n = i + 1;
          const x = lado === "cima" ? n : n - 1;
          if (x < 1) return null; // por baixo, o primeiro termo fica de fora
          return <rect key={n} x={sx(x)} y={sy(n ** -p)} width={sx(x + 1) - sx(x)} height={sy(0) - sy(n ** -p)} className={lado === "cima" ? "fill-hl stroke-hl" : "fill-ok stroke-ok"} fillOpacity={0.35} />;
        })}
        <line x1={24} y1={sy(0)} x2={W - 8} y2={sy(0)} className="stroke-foreground" />
        <line x1={24} y1={sy(0)} x2={24} y2={6} className="stroke-foreground" />
        <path d={caminho(XS.map((x) => [sx(x), sy(x ** -p)]))} fill="none" className="stroke-calc" strokeWidth={2.2} />
        {[1, 2, 3, 5, 8, 11].map((x) => (
          <text key={x} x={sx(x)} y={H - 4} textAnchor="middle" fontSize={9} className="fill-muted-foreground">
            {x}
          </text>
        ))}
        <text x={W - 10} y={16} textAnchor="end" fontSize={9} className="fill-calc stroke-background" {...HALO}>
          y = 1/xᵖ
        </text>
      </svg>
      <Knob label={`log₁₀ N (N = ${N.toLocaleString("pt-BR")} termos)`} value={m} set={setM} min={0} max={MAXM} step={0.25} />
      <svg viewBox={`0 0 ${W} ${GH}`} className="w-full" role="img" aria-label="Soma parcial S_N entre as duas integrais, com N em escala log">
        <path
          d={caminho([...curva.map(([n]) => [gx(Math.log10(n)), gy(1 + integralP(p, 1, n))] as [number, number]), ...[...curva].reverse().map(([n]) => [gx(Math.log10(n)), gy(integralP(p, 1, n + 1))] as [number, number])]) + "Z"}
          className="fill-ok"
          fillOpacity={0.15}
        />
        {Number.isFinite(limite) && limite < topo && <line x1={24} x2={W - 8} y1={gy(limite)} y2={gy(limite)} className="stroke-ok" strokeDasharray="4 3" />}
        <line x1={24} y1={gy(0)} x2={W - 8} y2={gy(0)} className="stroke-foreground" />
        <path d={caminho(curva.map(([n, s]) => [gx(Math.log10(n)), gy(s)]))} fill="none" className="stroke-calc" strokeWidth={2.2} />
        <circle cx={gx(Math.log10(N))} cy={gy(exato)} r={4} className="fill-bad" />
        {[0, 2, 4, 6].map((k) => (
          <text key={k} x={gx(k)} y={GH - 3} textAnchor={k === MAXM ? "end" : k === 0 ? "start" : "middle"} fontSize={9} className="fill-muted-foreground">
            {(10 ** k).toLocaleString("pt-BR")}
          </text>
        ))}
        <text x={W - 10} y={GH - 18} textAnchor="end" fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
          <IdxSvg texto="linha: S_N · faixa: entre as duas integrais" px={9} />
        </text>
      </svg>
      <Readout
        items={[
          ["N", N.toLocaleString("pt-BR")],
          ["∫ de 1 a N+1", fmt(inf, 5)],
          ["S_N", fmt(exato, 5)],
          ["1 + ∫ de 1 a N", fmt(sup, 5)],
          ["teto 1 + ∫ de 1 a ∞", Number.isFinite(limite) ? fmt(limite, 4) : "∞: diverge"],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        <Idx>
          Cada termo 1/nᵖ é um retângulo de base 1. Por cima da curva, a área deles passa da área sob 1/xᵖ de 1 a N + 1; por baixo, sem o primeiro termo, fica abaixo da
          área de 1 a N. A soma fica presa entre as duas integrais: se ∫₁^∞ é finita (p &gt; 1), a soma tem teto e converge; se não é (p ≤ 1), a soma vai junto para o
          infinito. Passe p por 1 e veja a linha tracejada do teto sumir.
        </Idx>
      </p>
    </div>
  );
}
