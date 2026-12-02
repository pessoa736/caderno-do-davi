"use client";
import { useState } from "react";
import { Arrow, Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";

const HC = 1239.84; // eV·nm
const RY = 13.6; // eV
const E = (n: number) => -RY / (n * n);
const SERIES = ["", "Lyman", "Balmer", "Paschen", "Brackett", "Pfund", "Humphreys"];

// comprimento de onda (nm) → cor aproximada (Bruton); fora do visível devolve null
function cor(nm: number) {
  if (nm < 380 || nm > 750) return null;
  let r = 0, g = 0, b = 0;
  if (nm < 440) [r, g, b] = [-(nm - 440) / 60, 0, 1];
  else if (nm < 490) [r, g, b] = [0, (nm - 440) / 50, 1];
  else if (nm < 510) [r, g, b] = [0, 1, -(nm - 510) / 20];
  else if (nm < 580) [r, g, b] = [(nm - 510) / 70, 1, 0];
  else if (nm < 645) [r, g, b] = [1, -(nm - 645) / 65, 0];
  else [r, g, b] = [1, 0, 0];
  const f = nm < 420 ? 0.3 + (0.7 * (nm - 380)) / 40 : nm > 700 ? 0.3 + (0.7 * (750 - nm)) / 50 : 1;
  return `rgb(${[r, g, b].map((c) => Math.round(255 * Math.pow(c * f, 0.8))).join(",")})`;
}

const Y = (n: number) => 14 + (-E(n) / RY) * 200; // energia → y (0 eV no topo)
const LX0 = 54;
const LX1 = 190;
const SX = (nm: number) => 14 + ((nm - 380) / (750 - 380)) * 302;

export default function EspectroHidrogenio() {
  const [ni, setNi] = useState(4);
  const [nf, setNf] = useState(2);
  const dE = E(ni) - E(nf); // > 0 absorve, < 0 emite
  const eV = Math.abs(dE);
  const lam = eV > 0 ? HC / eV : 0;
  const c = cor(lam);
  const regiao = lam === 0 ? "—" : lam < 380 ? "ultravioleta" : lam <= 750 ? "visível" : "infravermelho";
  const serie = SERIES[Math.min(ni, nf)] || "—";
  const balmer = [3, 4, 5, 6, 7].map((n) => ({ n, nm: HC / (RY * (1 / 4 - 1 / (n * n))) }));
  const x0 = (LX0 + LX1) / 2;

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 330 232" className="mx-auto w-full max-w-md">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <g key={n}>
            <line x1={LX0} x2={LX1} y1={Y(n)} y2={Y(n)} className={n === ni || n === nf ? "stroke-foreground" : "stroke-muted-foreground/50"} strokeWidth={n === ni || n === nf ? 2.5 : 1} />
            {n <= 4 && (
              <text x={LX0 - 6} y={Y(n) + 3} textAnchor="end" className="fill-muted-foreground text-[10px]">
                n = {n}
              </text>
            )}
          </g>
        ))}
        <text x={LX0 - 6} y={Y(7) - 10} textAnchor="end" className="fill-muted-foreground text-[9px]">
          5, 6, 7 …
        </text>
        <text x={LX1 + 6} y={17} className="fill-muted-foreground text-[9px]">
          0 eV (n → ∞)
        </text>
        <text x={LX1 + 6} y={Y(1) + 3} className="fill-muted-foreground text-[9px]">
          {fmt(E(1), 3)} eV
        </text>
        {ni !== nf && <Arrow x1={x0} y1={Y(ni)} x2={x0} y2={Y(nf)} className={dE < 0 ? "text-stat" : "text-chem"} w={3} />}
        {ni !== nf && (
          <g>
            <rect x={228} y={90} width={86} height={46} rx={8} fill={c ?? "none"} className={c ? "" : "stroke-muted-foreground fill-muted"} strokeDasharray={c ? undefined : "4 3"} />
            <text x={271} y={109} textAnchor="middle" className={c ? "fill-black text-[11px] font-bold" : "fill-foreground text-[11px] font-bold"}>
              {fmt(lam, 4)} nm
            </text>
            <text x={271} y={125} textAnchor="middle" className={c ? "fill-black text-[10px]" : "fill-muted-foreground text-[10px]"}>
              {regiao}
            </text>
          </g>
        )}
      </svg>

      <svg viewBox="0 0 330 56" className="mx-auto w-full max-w-md rounded-lg border bg-muted/20">
        <text x={8} y={11} className="fill-muted-foreground text-[9px]">
          linhas visíveis da série de Balmer (termina em n = 2)
        </text>
        <rect x={SX(380)} y={16} width={SX(750) - SX(380)} height={16} className="fill-foreground/80" />
        {balmer.map((b) => (
          <line key={b.n} x1={SX(b.nm)} x2={SX(b.nm)} y1={16} y2={32} stroke={cor(b.nm) ?? "white"} strokeWidth={b.n === ni && nf === 2 ? 4 : 2} />
        ))}
        {lam >= 380 && lam <= 750 && <path d={`M ${SX(lam)} 33 l -4 7 h 8 z`} className="fill-foreground" />}
        {[400, 500, 600, 700].map((t) => (
          <text key={t} x={SX(t)} y={51} textAnchor="middle" className="fill-muted-foreground text-[9px]">
            {t}
          </text>
        ))}
      </svg>

      <Knob label="nível inicial nᵢ" value={ni} set={setNi} min={1} max={7} />
      <Knob label="nível final n_f" value={nf} set={setNf} min={1} max={7} />
      <Readout
        items={[
          ["processo", ni === nf ? "nenhum" : dE < 0 ? "emissão" : "absorção"],
          ["série", ni === nf ? "—" : serie],
          ["E(nᵢ)", `${fmt(E(ni), 4)} eV`],
          ["E(n_f)", `${fmt(E(nf), 4)} eV`],
          ["energia do fóton", `${fmt(eV, 4)} eV`],
          ["λ", lam ? `${fmt(lam, 4)} nm` : "—"],
          ["frequência", lam ? `${fmt(299792458 / (lam * 1e-9) / 1e14, 4)}×10¹⁴ Hz` : "—"],
          ["região", regiao],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Eₙ = −13,6 eV/n² e λ = hc/E, com hc = 1239,84 eV·nm. Seta para baixo: o elétron cai e o átomo emite um fóton; seta para cima: o átomo absorve. Só a série de Balmer (n_f = 2) tem linhas
        na luz visível; Lyman cai no ultravioleta e Paschen no infravermelho. Os níveis ficam cada vez mais juntos perto de 0 eV, e por isso as linhas de cada série se juntam.
      </p>
    </div>
  );
}
