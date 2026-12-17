"use client";
import { useState } from "react";
import { Chip, HALO, Knob, Readout, rad } from "./controls";
import { fmt } from "@/lib/compare";
import { acertoKnn, pontosPorClasse, vizinhoMaisProximo } from "@/lib/dl";

// vetores de características de brinquedo em 2D, normalizados: só a direção conta (cosseno)
const CLASSES = [
  { nome: "siamês", ang: 30, cor: "fill-hl", traco: "stroke-hl" },
  { nome: "beagle", ang: 150, cor: "fill-ok", traco: "stroke-ok" },
  { nome: "persa", ang: 270, cor: "fill-bad", traco: "stroke-bad" },
];
const W = 300;
const C = 92;
const R = 74;
const px = (v: number[], r = R) => [C + r * v[0], C - r * v[1]] as const;

export default function KnnPoucosRotulos() {
  const [k, setK] = useState(1);
  const [esp, setEsp] = useState(12);
  const [ang, setAng] = useState(80);
  const centros = CLASSES.map((c) => c.ang);
  const suporte = pontosPorClasse(centros, k, esp, 3);
  const teste = pontosPorClasse(centros, 40, esp, 99);
  const acerto = acertoKnn(teste, suporte);
  const q = [Math.cos(rad(ang)), Math.sin(rad(ang))];
  const nn = vizinhoMaisProximo(q, suporte);
  const [qx, qy] = px(q);
  const [nx, ny] = px(suporte[nn.indice].v);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-muted-foreground">fotos rotuladas por classe:</span>
        {[1, 2, 3, 5].map((x) => (
          <Chip key={x} on={k === x} onClick={() => setK(x)}>
            {x}
          </Chip>
        ))}
      </div>
      <Knob label="espalhamento de cada classe (características ruins = muito)" value={esp} set={setEsp} min={4} max={70} step={1} unit="°" />
      <Knob label="direção do vetor da foto nova" value={ang} set={setAng} min={0} max={359} step={1} unit="°" />
      <svg viewBox={`0 0 ${W} 190`} className="w-full" role="img" aria-label="Vetores das fotos de teste e das rotuladas, a foto nova e o vizinho mais próximo dela">
        <circle cx={C} cy={C} r={R} className="fill-none stroke-muted-foreground/30" strokeDasharray="3 3" />
        {teste.map((t, i) => {
          const [x, y] = px(t.v, R - 6 - (i % 4) * 4);
          return <circle key={i} cx={x} cy={y} r={2} className={CLASSES[t.classe].cor} fillOpacity={0.35} />;
        })}
        {suporte.map((s, i) => {
          const [x, y] = px(s.v);
          return <circle key={i} cx={x} cy={y} r={5} className={`${CLASSES[s.classe].cor} stroke-foreground`} strokeWidth={i === nn.indice ? 2 : 0.5} />;
        })}
        <line x1={C} y1={C} x2={qx} y2={qy} className="stroke-foreground" strokeWidth={2} />
        <line x1={qx} y1={qy} x2={nx} y2={ny} className="stroke-foreground" strokeDasharray="3 2" />
        <text x={qx} y={qy - 6} textAnchor="middle" className="fill-foreground stroke-background text-[10px]" {...HALO}>
          foto nova
        </text>
        {CLASSES.map((c, i) => (
          <g key={c.nome} transform={`translate(196 ${24 + i * 22})`}>
            <circle cx={5} cy={-3} r={5} className={c.cor} />
            <text x={14} y={0} className="fill-foreground text-[10px]">
              {c.nome}
            </text>
          </g>
        ))}
        <text x={196} y={104} className="fill-muted-foreground text-[9px]">
          grandes: rotuladas
        </text>
        <text x={196} y={116} className="fill-muted-foreground text-[9px]">
          pequenas: teste (120)
        </text>
      </svg>
      <Readout
        items={[
          ["foto nova →", CLASSES[nn.classe].nome],
          ["cosseno do vizinho", fmt(nn.cosseno, 3)],
          ["acerto no teste", `${fmt(100 * acerto, 3)} %`],
          ["rótulos usados", String(3 * k)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Três raças de brinquedo. Um extrator bom, como o DINOv2, deixa as fotos da mesma raça apontando para o mesmo lado (pouco espalhamento): aí uma foto rotulada
        por classe já acerta quase tudo. Com características ruins, as classes se misturam e nem cinco rótulos salvam o vizinho mais próximo.
      </p>
    </div>
  );
}
