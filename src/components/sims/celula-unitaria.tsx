"use client";
import { useState } from "react";
import { Btn, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { densidadeDeAresta, empacotamento, metaisCristal, raio, REDES, type Rede } from "@/lib/cristal";
import { Idx } from "@/lib/idx";

const selectCls = "h-10 w-full rounded-lg border bg-background px-2 text-sm";
const CONTA: Record<Rede, string> = {
  sc: "8 vértices × ⅛ = 1 átomo",
  bcc: "8 vértices × ⅛ + 1 no centro = 2 átomos",
  fcc: "8 vértices × ⅛ + 6 faces × ½ = 4 átomos",
};

/** Corte da célula no plano em que os átomos se tocam: face (CS e CFC) ou plano diagonal (CCC). */
function Corte({ rede }: { rede: Rede }) {
  const s = 150; // lado do desenho para a aresta a
  const largura = rede === "bcc" ? s * Math.SQRT2 : s;
  const r = (raio(rede, 1) * s); // raio na escala do desenho
  const x0 = 20;
  const y0 = 20;
  const pts: [number, number, boolean][] =
    rede === "sc"
      ? [[0, 0, true], [s, 0, true], [0, s, true], [s, s, true]]
      : rede === "bcc"
        ? [[0, 0, true], [largura, 0, true], [0, s, true], [largura, s, true], [largura / 2, s / 2, false]]
        : [[0, 0, true], [s, 0, true], [0, s, true], [s, s, true], [s / 2, s / 2, false]];
  return (
    <svg viewBox={`0 0 ${largura + 40} ${s + 58}`} className="mx-auto w-full max-w-xs" role="img" aria-label={`Corte da célula ${REDES[rede].nome}`}>
      <defs>
        <clipPath id={`cel-${rede}`}>
          <rect x={x0} y={y0} width={largura} height={s} />
        </clipPath>
      </defs>
      <g clipPath={`url(#cel-${rede})`}>
        {pts.map(([x, y, v], i) => (
          <circle key={i} cx={x0 + x} cy={y0 + y} r={r} className={v ? "fill-chem/40 stroke-foreground/60" : "fill-chem/70 stroke-foreground/60"} strokeWidth={1} />
        ))}
      </g>
      <rect x={x0} y={y0} width={largura} height={s} fill="none" className="stroke-foreground" strokeWidth={1.5} />
      {rede !== "sc" && <line x1={x0} y1={y0 + (rede === "bcc" ? 0 : s)} x2={x0 + largura} y2={y0 + (rede === "bcc" ? s : 0)} className="stroke-foreground/60" strokeDasharray="4 3" />}
      <text x={x0 + largura / 2} y={y0 + s + 18} textAnchor="middle" fontSize={11} className="fill-foreground">
        {rede === "bcc" ? "a√2 (diagonal da face)" : "a"}
      </text>
      <text x={x0 + largura / 2} y={y0 + s + 34} textAnchor="middle" fontSize={10} className="fill-muted-foreground">
        {rede === "sc" ? "face: os vizinhos se tocam na aresta" : rede === "bcc" ? "plano diagonal: contato ao longo de a√3" : "face: contato ao longo de a√2"}
      </text>
    </svg>
  );
}

export default function CelulaUnitaria() {
  const [id, setId] = useState("Cu");
  const [palpite, setPalpite] = useState<number | null>(null);
  const m = metaisCristal.find((x) => x.id === id)!;
  const info = REDES[m.rede];
  const r = raio(m.rede, m.a);
  const rho = densidadeDeAresta(m.rede, m.a, m.M);
  const certo = palpite === info.Z;
  const erro = (100 * (rho - m.rho)) / m.rho;

  return (
    <div className="space-y-3">
      <label className="block space-y-1 text-xs text-muted-foreground">
        Metal (rede cristalina à temperatura ambiente)
        <select
          value={id}
          onChange={(e) => {
            setId(e.target.value);
            setPalpite(null);
          }}
          className={selectCls}
          aria-label="metal"
        >
          {metaisCristal.map((x) => (
            <option key={x.id} value={x.id}>
              {x.id}: {REDES[x.rede].nome} ({REDES[x.rede].sigla})
            </option>
          ))}
        </select>
      </label>

      <div className="space-y-2 rounded-lg border border-hl/50 bg-hl/10 p-2 text-sm">
        <p>
          <strong>Preveja:</strong> quantos átomos pertencem, ao todo, a uma célula {info.nome} ({info.sigla})? Lembre que um átomo no vértice é dividido entre 8 células e um na face, entre 2.
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {[1, 2, 4, 9].map((z) => (
            <Btn key={z} disabled={palpite !== null} onClick={() => setPalpite(z)} className={cn(palpite === z && (z === info.Z ? "border-ok bg-ok/20" : "border-bad bg-bad/20"))}>
              {z}
            </Btn>
          ))}
        </div>
      </div>

      {palpite !== null && (
        <>
          <p className={cn("rounded-lg border p-2 text-sm", certo ? "border-ok/60 bg-ok/10" : "border-bad/60 bg-bad/10")}>
            <strong>{certo ? "Acertou." : `Não: você marcou ${palpite}.`}</strong> {CONTA[m.rede]}. Cada átomo tem {info.coord} vizinhos mais próximos, e {info.contato}.
          </p>
          <Corte rede={m.rede} />
          <Readout
            items={[
              ["átomos/célula", String(info.Z)],
              ["coordenação", String(info.coord)],
              ["aresta a", `${fmt(m.a)} pm`],
              ["raio r", `${fmt(r)} pm`],
              ["empacotamento", `${fmt(100 * empacotamento(m.rede))} %`],
              ["ρ calc.", `${fmt(rho)} g/cm³`],
            ]}
          />
          <p className="text-xs text-muted-foreground">
            <Idx>
              ρ = Z · M / (N_A · a³) = {info.Z} × {fmt(m.M)} / (6,022 × 10²³ × ({fmt(m.a)} × 10⁻¹⁰ cm)³) = {fmt(rho)} g/cm³. Tabelada: {fmt(m.rho)} g/cm³ ({erro >= 0 ? "+" : "−"}
              {fmt(Math.abs(erro), 2)} %).
            </Idx>
          </p>
        </>
      )}
    </div>
  );
}
