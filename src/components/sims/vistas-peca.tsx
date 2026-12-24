"use client";
import { useState } from "react";
import { Chip, HALO, Knob, Readout } from "./controls";
import { faces3d, pecas, vista, type Lado, type NomeVista, type Vista } from "@/lib/eg";

const U = 18; // px por quadradinho nas vistas (cada um tem 10 mm)
const GAP = 34;
// a cor diz a face: a mesma na peça e na vista
const COR: Record<Lado, string> = { frente: "fill-eg", cima: "fill-hl", esquerda: "fill-stat", direita: "fill-stat", tras: "fill-eg" };

function Desenho({ v, x, y, cor, nome }: { v: Vista; x: number; y: number; cor: string; nome: string }) {
  const ls = [...v.linhas].sort((a, b) => Number(b.oculta) - Number(a.oculta));
  return (
    <g transform={`translate(${x} ${y})`} data-vista={nome}>
      <rect width={v.w * U} height={v.h * U} className={cor} opacity={0.14} />
      {ls.map((l, i) => (
        <line
          key={i}
          x1={l.x1 * U}
          x2={l.x2 * U}
          y1={(v.h - l.y1) * U}
          y2={(v.h - l.y2) * U}
          className="stroke-foreground"
          strokeWidth={l.oculta ? 1 : 2}
          strokeDasharray={l.oculta ? "4 3" : undefined}
          strokeLinecap={l.oculta ? "butt" : "round"}
        />
      ))}
    </g>
  );
}

export default function VistasPeca() {
  const [pi, setPi] = useState(0);
  const [primeiro, setPrimeiro] = useState(true);
  const [giro, setGiro] = useState(-35);
  const p = pecas[pi];
  const lado: NomeVista = primeiro ? "esquerda" : "direita";
  const [fr, su, la] = [vista(p, "frontal"), vista(p, "superior"), vista(p, lado)];
  const fs = faces3d(p, giro, 28);
  const S = 15;
  const W = 300;
  // folha: a frontal fica em cima no 1º diedro e embaixo no 3º
  const x0 = 22;
  const x1 = x0 + fr.w * U + GAP;
  const yFr = primeiro ? 18 : 18 + su.h * U + GAP;
  const ySu = primeiro ? 18 + fr.h * U + GAP : 18;
  const H = 18 + (fr.h + su.h) * U + GAP + 18;
  const ySimb = ySu + (su.h * U) / 2;
  const n = [fr, su, la].reduce((s, v) => s + v.linhas.filter((l) => l.oculta).length, 0);
  const fina = "stroke-foreground/30";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {pecas.map((k, i) => (
          <Chip key={k.id} on={i === pi} onClick={() => setPi(i)}>
            {k.nome}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-1">
        <Chip on={primeiro} onClick={() => { setPrimeiro(true); setGiro(-35); }}>
          1º diedro (ABNT)
        </Chip>
        <Chip on={!primeiro} onClick={() => { setPrimeiro(false); setGiro(35); }}>
          3º diedro (EUA)
        </Chip>
      </div>
      <svg viewBox={`0 0 ${W} 150`} className="w-full" role="img" aria-label={`Peça em perspectiva: ${p.nome}`}>
        <g transform={`translate(${W / 2} 75)`}>
          {fs.map((f, i) => (
            <g key={i}>
              <polygon points={f.pontos.map(([a, b]) => `${a * S},${-b * S}`).join(" ")} className="fill-background" />
              <polygon points={f.pontos.map(([a, b]) => `${a * S},${-b * S}`).join(" ")} className={`${COR[f.lado]} stroke-background`} fillOpacity={f.lado === "cima" ? 0.45 : f.lado === "frente" ? 0.4 : 0.5} strokeOpacity={0.6} strokeWidth={0.6} />
              {f.arestas.map(([a, b], k) => (
                <line key={k} x1={a[0] * S} y1={-a[1] * S} x2={b[0] * S} y2={-b[1] * S} className="stroke-foreground" strokeWidth={1.4} strokeLinecap="round" />
              ))}
            </g>
          ))}
        </g>
      </svg>
      <Knob label="girar a peça" value={giro} set={setGiro} min={-80} max={80} step={5} unit="°" />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border bg-background" role="img" aria-label={`Vistas no ${primeiro ? "1º" : "3º"} diedro: frontal, superior ${primeiro ? "abaixo" : "acima"} e lateral ${lado} à direita`}>
        {[0, fr.w].map((u) => (
          <line key={`v${u}`} x1={x0 + u * U} x2={x0 + u * U} y1={Math.min(yFr, ySu)} y2={Math.max(yFr + fr.h * U, ySu + su.h * U)} className={fina} strokeWidth={0.8} />
        ))}
        {[0, fr.h].map((t) => (
          <line key={`h${t}`} y1={yFr + t * U} y2={yFr + t * U} x1={x0} x2={x1 + la.w * U} className={fina} strokeWidth={0.8} />
        ))}
        <Desenho v={fr} x={x0} y={yFr} cor={COR.frente} nome="frontal" />
        <Desenho v={su} x={x0} y={ySu} cor={COR.cima} nome="superior" />
        <Desenho v={la} x={x1} y={yFr} cor={COR.esquerda} nome="lateral" />
        {(
          [
            [x0, yFr - 5, "frontal"],
            [x0, ySu - 5, "superior"],
            [x1, yFr - 5, `lateral ${lado}`],
          ] as const
        ).map(([x, y, t]) => (
          <text key={t} x={x} y={y} fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
            {t}
          </text>
        ))}
        {/* símbolo do método: a ponta do trapézio foge dos círculos no 1º diedro e aponta para eles no 3º */}
        <g transform={`translate(${x1 + 4} ${ySimb})`} className="stroke-foreground" fill="none" strokeWidth={1.4} data-simbolo={primeiro ? "1" : "3"}>
          <polygon points={primeiro ? "0,-6 26,-12 26,12 0,6" : "34,-6 60,-12 60,12 34,6"} />
          <circle cx={primeiro ? 46 : 12} cy={0} r={12} />
          <circle cx={primeiro ? 46 : 12} cy={0} r={6} />
        </g>
      </svg>
      <Readout
        items={[
          ["largura", `${p.n[0] * 10} mm`],
          ["altura", `${p.n[2] * 10} mm`],
          ["profundidade", `${p.n[1] * 10} mm`],
          ["tracejadas", String(n)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        A cor diz de qual face vem cada vista, e cada quadradinho tem 10 mm. Troque o diedro: as vistas quase não mudam, só o lugar delas, e a lateral passa a ser a do outro lado. Com o{" "}
        <strong>canal escondido</strong>, a frontal só tem tracejadas por dentro: é a peça que pede um corte. Gire e confira que a largura aparece na frontal e na superior, a altura
        na frontal e na lateral, e a profundidade na superior e na lateral.
      </p>
    </div>
  );
}
