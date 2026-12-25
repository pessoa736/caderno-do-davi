"use client";
import { useState } from "react";
import { Arrow, Chip, HALO, Readout, rad } from "./controls";
import { Slider } from "@/components/ui/slider";
import { fmt } from "@/lib/compare";
import { zeroShot } from "@/lib/dl";

// espaço de brinquedo em 2D: cada frase e cada imagem é uma direção; o cosseno é o cosseno do ângulo entre elas
const FRASES = [
  { nome: "gato", ang: 20 },
  { nome: "cachorro", ang: 75 },
  { nome: "carro", ang: 200 },
  { nome: "avião", ang: 250 },
];
const TIGRE = { nome: "tigre", ang: 34 };
const IMAGENS = [
  { nome: "foto de gato", ang: 18 },
  { nome: "gato listrado", ang: 29 },
  { nome: "cachorro", ang: 73 },
  { nome: "carro", ang: 205 },
  { nome: "desenho ambíguo", ang: 135 },
];
const pct = (p: number) => (p < 1e-5 ? "< 0,001 %" : `${fmt(100 * p, 3)} %`);
const vet = (a: number) => [Math.cos(rad(a)), Math.sin(rad(a))];
const W = 300;
const C = 92; // folga à esquerda para o rótulo "carro"
const R = 54;

export default function ClipZeroShot() {
  const [im, setIm] = useState(0);
  const [tigre, setTigre] = useState(false);
  const [lt, setLt] = useState(-1); // log10 da temperatura
  const tau = 10 ** lt;
  const frases = tigre ? [...FRASES, TIGRE] : FRASES;
  const { sims, probs } = zeroShot(vet(IMAGENS[im].ang), frases.map((f) => vet(f.ang)), tau);
  const k = probs.indexOf(Math.max(...probs));
  const BX = 176;
  const BW = W - BX - 4;
  const [ix, iy] = [C + R * Math.cos(rad(IMAGENS[im].ang)), C - R * Math.sin(rad(IMAGENS[im].ang))];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {IMAGENS.map((x, i) => (
          <Chip key={x.nome} on={im === i} onClick={() => setIm(i)}>
            {x.nome}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Chip on={tigre} onClick={() => setTigre(!tigre)}>
          + classe &ldquo;tigre&rdquo;
        </Chip>
      </div>
      <label className="block space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">temperatura τ</span>
          <span className="shrink-0 pl-2 font-mono whitespace-nowrap">{fmt(tau, 3)}</span>
        </div>
        <Slider value={[lt]} min={-2} max={0} step={0.05} onValueChange={([v]) => setLt(v)} className="py-1" aria-label="temperatura τ" aria-valuetext={fmt(tau, 3)} />
      </label>
      <svg viewBox={`0 0 ${W} 182`} className="w-full" role="img" aria-label="Direções das frases e da imagem no espaço comum, e as probabilidades zero-shot">
        <circle cx={C} cy={C} r={R} className="fill-none stroke-muted-foreground/30" strokeDasharray="3 3" />
        {frases.map((f, i) => {
          const x = C + R * Math.cos(rad(f.ang));
          const y = C - R * Math.sin(rad(f.ang));
          return (
            <g key={f.nome}>
              <line x1={C} y1={C} x2={x} y2={y} className={i === k ? "stroke-hl" : "stroke-foreground/40"} strokeWidth={1.5} />
              <text x={C + (R + 14) * Math.cos(rad(f.ang))} y={C - (R + 14) * Math.sin(rad(f.ang)) + 3} textAnchor="middle" className="fill-foreground stroke-background text-[9px]" {...HALO}>
                {f.nome}
              </text>
            </g>
          );
        })}
        <Arrow x1={C} y1={C} x2={ix} y2={iy} className="text-bad" w={2} />
        <text x={4} y={179} className="fill-muted-foreground text-[9px]">
          vermelho: a imagem
        </text>
        {frases.map((f, i) => (
          <g key={f.nome} transform={`translate(${BX} ${14 + i * 30})`}>
            <text x={0} y={0} className="fill-foreground text-[10px]">
              {f.nome}
            </text>
            <rect x={0} y={4} width={BW} height={11} className="fill-muted" />
            <rect x={0} y={4} width={BW * probs[i]} height={11} className={i === k ? "fill-hl" : "fill-foreground/45"} />
            <text x={BW} y={0} textAnchor="end" className="fill-foreground font-mono text-[9px]">
              {pct(probs[i])}
            </text>
          </g>
        ))}
      </svg>
      <Readout
        items={[
          ["vencedora", frases[k].nome],
          ["probabilidade", pct(probs[k])],
          ["cosseno dela", fmt(sims[k], 3)],
          ["2º cosseno", fmt([...sims].sort((a, b) => b - a)[1], 3)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Espaço de brinquedo em 2D (o CLIP usa centenas de dimensões). Probabilidade = softmax(cosseno/τ) só entre as frases da lista. Ligue o tigre com o gato
        listrado: o cosseno com &ldquo;gato&rdquo; não muda, mas a probabilidade dele cai. No desenho ambíguo, nenhuma classe serve, e mesmo assim a softmax escolhe
        uma, com τ pequeno até com confiança.
      </p>
    </div>
  );
}
