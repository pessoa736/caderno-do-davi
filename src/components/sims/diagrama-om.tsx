"use client";
import { useState } from "react";
import { Btn, Chip, HALO, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { analisar, diatomicas, NIVEIS_1S, niveis2p } from "@/lib/om";

type Palpite = "para" | "dia";
const seta = (e: number) => (e === 2 ? "↑↓" : e === 1 ? "↑" : "");

export default function DiagramaOM() {
  const [k, setK] = useState(diatomicas.findIndex((d) => d.id === "O2"));
  const [palpite, setPalpite] = useState<Palpite | null>(null);
  const [mistura, setMistura] = useState<boolean | null>(null); // null = a da molécula
  const d = diatomicas[k];
  const mix = d.periodo === 2 ? (mistura ?? d.mistura) : true;
  const niveis = d.periodo === 1 ? NIVEIS_1S : niveis2p(mix);
  const r = analisar(niveis, d.n);
  const certo = palpite === (r.paramagnetica ? "para" : "dia");
  const trocada = d.periodo === 2 && mix !== d.mistura;
  const escolher = (i: number) => {
    setK(i);
    setPalpite(null);
    setMistura(null);
  };

  const H = 34 + niveis.length * 40;
  const y = (i: number) => H - 30 - i * 40;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {diatomicas.map((x, i) => (
          <Chip key={x.id} on={i === k} onClick={() => escolher(i)}>
            {x.nome}
          </Chip>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {d.nome}: {d.n} elétrons {d.periodo === 1 ? "nos orbitais formados pelos 1s" : "de valência (os do 1s, internos, ficam de fora e não mudam a ordem de ligação)"}.
      </p>

      <div className="space-y-2 rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-2 text-sm">
        <p>
          <strong>Preveja:</strong> a molécula {d.nome} é atraída por um ímã (paramagnética) ou não (diamagnética)?
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          <Btn disabled={palpite !== null} onClick={() => setPalpite("para")} className={cn(palpite === "para" && (certo ? "border-ok bg-ok/20" : "border-bad bg-bad/20"))}>
            paramagnética
          </Btn>
          <Btn disabled={palpite !== null} onClick={() => setPalpite("dia")} className={cn(palpite === "dia" && (certo ? "border-ok bg-ok/20" : "border-bad bg-bad/20"))}>
            diamagnética
          </Btn>
        </div>
      </div>

      {palpite !== null && (
        <>
          <p className={cn("rounded-lg border p-2 text-sm", certo ? "border-ok/60 bg-ok/10" : "border-bad/60 bg-bad/10")}>
            <strong>{certo ? "Acertou." : `Não: você previu ${palpite === "para" ? "paramagnética" : "diamagnética"}.`}</strong>{" "}
            {r.paramagnetica
              ? `${d.nome} tem ${r.desemparelhados} elétron${r.desemparelhados > 1 ? "s" : ""} desemparelhado${r.desemparelhados > 1 ? "s" : ""}: é paramagnética.`
              : `${d.nome} tem todos os elétrons emparelhados: é diamagnética.`}{" "}
            {d.nota}
          </p>

          <svg viewBox={`0 0 320 ${H}`} className="w-full max-w-sm" role="img" aria-label={`Diagrama de orbitais moleculares de ${d.nome}`}>
            <text x={8} y={14} fontSize={10} className="fill-muted-foreground">
              energia ↑
            </text>
            {r.occ.map((o, i) => {
              const cx = 190;
              const xs = o.om.deg === 1 ? [cx - 14] : [cx - 32, cx + 4];
              return (
                <g key={o.om.id}>
                  <text x={110} y={y(i) + 5} textAnchor="end" fontSize={13} className={cn("font-mono", o.om.lig ? "fill-ok" : "fill-bad")} {...HALO}>
                    {o.om.nome}
                  </text>
                  {xs.map((x, j) => (
                    <g key={j}>
                      <rect x={x} y={y(i) - 12} width={28} height={24} rx={3} className={cn("fill-background", o.om.lig ? "stroke-ok" : "stroke-bad")} strokeWidth={1.5} />
                      <text x={x + 14} y={y(i) + 5} textAnchor="middle" fontSize={14} className="fill-foreground font-semibold">
                        {seta(o.orbitais[j])}
                      </text>
                    </g>
                  ))}
                  <text x={250} y={y(i) + 4} fontSize={10} className="fill-muted-foreground">
                    {o.om.lig ? "ligante" : "antiligante"}
                  </text>
                </g>
              );
            })}
          </svg>

          <Readout
            items={[
              ["e⁻ ligantes", String(r.lig)],
              ["e⁻ antiligantes", String(r.anti)],
              ["ordem de ligação", fmt(r.ordem)],
              ["desemparelhados", String(r.desemparelhados)],
              ["magnetismo", r.paramagnetica ? "para" : "dia"],
              ["estável?", r.ordem > 0 ? "sim" : "não"],
            ]}
          />
          <p className="text-xs text-muted-foreground">
            Ordem de ligação = (ligantes − antiligantes) / 2 = ({r.lig} − {r.anti}) / 2 = {fmt(r.ordem)}.
          </p>

          {d.periodo === 2 && (
            <div className="space-y-1.5 rounded-lg border p-2 text-xs">
              <p>
                Ordem dos níveis em uso: <strong>{mix ? "com mistura s-p (π2p abaixo de σ2p, de Li₂ a N₂)" : "sem mistura (σ2p abaixo de π2p, de O₂ a Ne₂)"}</strong>.
              </p>
              <Btn onClick={() => setMistura(!mix)}>{mix ? "testar sem a mistura s-p" : "testar com a mistura s-p"}</Btn>
              {trocada && (
                <p className="rounded bg-yellow-500/10 p-1.5">
                  Ordem trocada só para comparar: a ordem de ligação não muda, mas o número de desemparelhados pode mudar ({d.id === "B2" || d.id === "C2" ? "é o caso aqui" : "não muda nesta molécula"}). O B₂ é paramagnético e o C₂ é diamagnético nos experimentos: só a ordem com mistura s-p explica os dois.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
