"use client";
import { useState } from "react";
import { Chip, Knob, Readout, rad, HALO } from "./controls";
import { fmt } from "@/lib/compare";
import { campos, linear, caminho } from "@/lib/calculo";

const W = 300;
const H = 150;
const S = 1.5; // corte de −1,5 a 1,5 em volta do ponto
const sx = (s: number) => 10 + ((s + S) / (2 * S)) * (W - 20);
const EH = 90;
const ex = (h: number) => 26 + (h / S) * (W - 34);

export default function Linearizacao() {
  const [ci, setCi] = useState(1);
  const [a, setA] = useState(1);
  const [b, setB] = useState(0.5);
  const [th, setTh] = useState(45);
  const [h, setH] = useState(0.5);
  const c = campos[ci];
  const u = [Math.cos(rad(th)), Math.sin(rad(th))];
  const f = (s: number) => c.f(a + s * u[0], b + s * u[1]);
  const l = (s: number) => linear(c, a, b, a + s * u[0], b + s * u[1]);
  const erro = (s: number) => Math.abs(f(s) - l(s));
  const SS = Array.from({ length: 121 }, (_, i) => -S + (i * 2 * S) / 120);
  const vs = SS.flatMap((s) => [f(s), l(s)]);
  const lo = Math.min(...vs);
  const hi = Math.max(...vs);
  const pad = (hi - lo) * 0.08 || 1;
  const sy = (v: number) => H - 10 - ((v - lo + pad) / (hi - lo + 2 * pad)) * (H - 20);
  const HS = Array.from({ length: 61 }, (_, i) => (i * S) / 60);
  const emax = Math.max(...HS.map(erro), 1e-6);
  const ey = (v: number) => EH - 14 - (v / emax) * (EH - 24);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {campos.map((k, i) => (
          <Chip key={k.id} on={i === ci} onClick={() => setCi(i)}>
            f = {k.nome}
          </Chip>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Knob label="a (ponto de tangência)" value={a} set={setA} min={-1.5} max={1.5} step={0.1} />
        <Knob label="b (ponto de tangência)" value={b} set={setB} min={-1.5} max={1.5} step={0.1} />
        <Knob label="direção do corte" value={th} set={setTh} min={0} max={180} step={5} unit="°" />
        <Knob label="distância h até o ponto" value={h} set={setH} min={0} max={S} step={0.05} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Corte de f = ${c.nome} e do plano tangente em (${fmt(a)}, ${fmt(b)}) na direção ${th}°`}>
        <line x1={sx(0)} x2={sx(0)} y1={4} y2={H - 4} className="stroke-foreground/30" />
        <path d={caminho(SS.map((s) => [sx(s), sy(f(s))]))} fill="none" className="stroke-foreground" strokeWidth={2.2} />
        <path d={caminho(SS.map((s) => [sx(s), sy(l(s))]))} fill="none" className="stroke-hl" strokeWidth={2} strokeDasharray="5 3" />
        <line x1={sx(h)} x2={sx(h)} y1={sy(f(h))} y2={sy(l(h))} className="stroke-bad" strokeWidth={3} />
        <circle cx={sx(0)} cy={sy(f(0))} r={4} className="fill-foreground" />
        <text x={14} y={14} fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
          contínua: f · tracejada ocre: plano tangente L · vermelho: erro
        </text>
      </svg>
      <svg viewBox={`0 0 ${W} ${EH}`} className="w-full" role="img" aria-label="Erro |f − L| em função da distância h">
        <line x1={26} x2={W - 8} y1={ey(0)} y2={ey(0)} className="stroke-foreground/60" />
        <path d={caminho(HS.map((s) => [ex(s), ey(erro(s))]))} fill="none" className="stroke-bad" strokeWidth={2} />
        <circle cx={ex(h)} cy={ey(erro(h))} r={4} className="fill-bad" />
        <text x={26} y={EH - 2} fontSize={9} className="fill-muted-foreground">
          h = 0
        </text>
        <text x={W - 8} y={EH - 2} textAnchor="end" fontSize={9} className="fill-muted-foreground">
          h = {fmt(S)}
        </text>
        <text x={30} y={12} fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
          erro |f − L| conforme se afasta do ponto
        </text>
      </svg>
      <Readout
        items={[
          ["f", fmt(f(h), 5)],
          ["L", fmt(l(h), 5)],
          ["erro", fmt(erro(h))],
          ["erro / h", h > 0 ? fmt(erro(h) / h, 3) : "—"],
          ["erro / h²", h > 0 ? fmt(erro(h) / (h * h), 3) : "—"],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Em cima, um corte da superfície e do plano tangente pelo ponto, na direção escolhida. O plano encosta na superfície e se afasta devagar. Diminua h: o erro / h vai
        a zero (é isso que torna f diferenciável), e o erro / h² quase não muda, porque o erro cresce como h². Por isso dL é uma boa estimativa para passos pequenos.
      </p>
    </div>
  );
}
