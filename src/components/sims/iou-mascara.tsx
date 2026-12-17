"use client";
import { useState } from "react";
import { Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { dice, iou, mascaraElipse } from "@/lib/dl";

const N = 20;
const CEL = 9;
const VERD = mascaraElipse(N, 10, 10, 6, 4.5); // a máscara verdadeira, fixa

export default function IouMascara() {
  const [dx, setDx] = useState(0);
  const [dy, setDy] = useState(0);
  const [esc, setEsc] = useState(1);
  const prev = mascaraElipse(N, 10 + dx, 10 + dy, 6 * esc, 4.5 * esc);
  const vp = VERD.filter((x, k) => x && prev[k]).length;
  const fp = prev.filter((x, k) => x && !VERD[k]).length;
  const fn = VERD.filter((x, k) => x && !prev[k]).length;
  const acertoPixel = 1 - (fp + fn) / (N * N);
  const i = iou(VERD, prev);
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-3">
        <Knob label="deslocar →" value={dx} set={setDx} min={-8} max={8} step={0.5} unit="cél." />
        <Knob label="deslocar ↓" value={dy} set={setDy} min={-8} max={8} step={0.5} unit="cél." />
        <Knob label="escala" value={esc} set={setEsc} min={0} max={1.8} step={0.05} unit="×" />
      </div>
      <div className="flex flex-wrap items-start gap-3">
        <svg viewBox={`0 0 ${N * CEL + 2} ${N * CEL + 2}`} className="w-48 shrink-0" role="img" aria-label="Máscara verdadeira e máscara prevista, com os pixels certos, os que sobram e os que faltam">
          {VERD.map((v, k) => {
            const p = prev[k];
            const cls = v && p ? "fill-ok" : p ? "fill-bad" : v ? "fill-hl" : "fill-muted";
            return <rect key={k} x={1 + (k % N) * CEL} y={1 + Math.floor(k / N) * CEL} width={CEL - 1} height={CEL - 1} className={cls} fillOpacity={v || p ? 0.85 : 0.5} />;
          })}
        </svg>
        <ul className="space-y-1 text-xs">
          <li>
            <span className="mr-1 inline-block size-3 bg-ok align-middle" /> certos (A ∩ B): {vp}
          </li>
          <li>
            <span className="mr-1 inline-block size-3 bg-bad align-middle" /> sobram (só B): {fp}
          </li>
          <li>
            <span className="mr-1 inline-block size-3 bg-hl align-middle" /> faltam (só A): {fn}
          </li>
        </ul>
      </div>
      <Readout
        items={[
          ["IoU", fmt(i, 3)],
          ["Dice", fmt(dice(VERD, prev), 3)],
          ["acerto por pixel", `${fmt(100 * acertoPixel, 3)} %`],
          ["IoU ≥ 0,5?", i >= 0.5 ? "sim" : "não"],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        A é a máscara verdadeira (um objeto de {VERD.filter(Boolean).length} pixels numa imagem de {N * N}); B, a prevista. Leve a escala a 0: a máscara vazia ainda
        acerta quase 80 % dos pixels, mas tem IoU zero. Aumente demais: ela cobre o objeto inteiro e o IoU cai pela união.
      </p>
    </div>
  );
}
