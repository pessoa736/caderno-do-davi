"use client";
import { useState } from "react";
import { Btn, Chip, Knob } from "./controls";
import { decidirBgp, type RotaBgp } from "@/lib/redes";
import { cn } from "@/lib/utils";

const INICIO: RotaBgp[] = [
  { id: "A", localPref: 100, asPath: 3, origem: 0, med: 20, ebgp: true, igp: 10 },
  { id: "B", localPref: 100, asPath: 2, origem: 0, med: 50, ebgp: true, igp: 30 },
  { id: "C", localPref: 150, asPath: 4, origem: 0, med: 0, ebgp: false, igp: 5 },
];
const ORIG = ["i", "e", "?"];

export default function DecisaoBgp() {
  const [rs, setRs] = useState(INICIO);
  const [sel, setSel] = useState(2);
  const { vencedora, etapas } = decidirBgp(rs);
  const r = rs[sel];
  const muda = (x: Partial<RotaBgp>) => setRs(rs.map((k, i) => (i === sel ? { ...k, ...x } : k)));
  const linhas: [string, (k: RotaBgp) => string][] = [
    ["LOCAL_PREF", (k) => String(k.localPref)],
    ["AS_PATH", (k) => `${k.asPath} ${k.asPath === 1 ? "AS" : "ASes"}`],
    ["ORIGIN", (k) => ORIG[k.origem]],
    ["MED", (k) => String(k.med)],
    ["sessão", (k) => (k.ebgp ? "eBGP" : "iBGP")],
    ["métrica IGP", (k) => String(k.igp)],
  ];
  return (
    <div className="space-y-3">
      <table className="w-full text-xs" aria-label="Três rotas para o mesmo prefixo">
        <thead>
          <tr>
            <th className="py-1 text-left font-normal text-muted-foreground">critério, em ordem</th>
            {rs.map((k) => (
              <th key={k.id} className={cn("py-1 text-center", k.id === vencedora && "text-ok")}>
                {k.id}
                {k.id === vencedora && " ✓"}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="font-mono">
          {linhas.map(([n, v], i) => {
            const e = etapas[i];
            const antes = i === 0 ? rs.map((k) => k.id) : (etapas[i - 1]?.sobram ?? []);
            return (
              <tr key={n} className={cn("border-t", e?.decidiu && "bg-hl/20")} data-decide={e?.decidiu ? n : undefined}>
                <td className="py-1.5">{n}</td>
                {rs.map((k) => (
                  <td key={k.id} className={cn("py-1.5 text-center", !e || !antes.includes(k.id) ? "text-muted-foreground" : e.sobram.includes(k.id) ? "font-semibold" : "text-[var(--red-texto)] line-through")}>
                    {v(k)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-sm" aria-live="polite">
        Escolhida: <strong>{vencedora}</strong>
        {etapas.at(-1)?.decidiu ? (
          <>
            , pelo critério <strong>{etapas.at(-1)!.criterio}</strong> ({etapas.at(-1)!.regra}).
          </>
        ) : (
          <>, no desempate final: empatou em tudo, e vale o menor router ID.</>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <span className="mr-1 text-xs text-muted-foreground">mexer na rota</span>
        {rs.map((k, i) => (
          <Chip key={k.id} on={i === sel} onClick={() => setSel(i)}>
            {k.id}
          </Chip>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Knob label={`LOCAL_PREF de ${r.id}`} value={r.localPref} set={(v) => muda({ localPref: v })} min={50} max={200} step={10} />
        <Knob label={`AS_PATH de ${r.id}`} value={r.asPath} set={(v) => muda({ asPath: v })} min={1} max={8} unit={r.asPath === 1 ? "AS" : "ASes"} />
        <Knob label={`MED de ${r.id}`} value={r.med} set={(v) => muda({ med: v })} min={0} max={100} step={10} />
        <Knob label={`métrica IGP até a saída de ${r.id}`} value={r.igp} set={(v) => muda({ igp: v })} min={0} max={50} step={5} />
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <Chip on={r.ebgp} onClick={() => muda({ ebgp: true })}>
          eBGP
        </Chip>
        <Chip on={!r.ebgp} onClick={() => muda({ ebgp: false })}>
          iBGP
        </Chip>
        {ORIG.map((o, i) => (
          <Chip key={o} on={r.origem === i} onClick={() => muda({ origem: i as 0 | 1 | 2 })}>
            ORIGIN {o}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => setRs(rs.map((k) => ({ ...k, localPref: 100 })))}>LOCAL_PREF 100 em todas</Btn>
        <Btn onClick={() => { setRs(INICIO); setSel(2); }}>rotas do exemplo</Btn>
      </div>
      <p className="text-xs text-muted-foreground">
        As três rotas são para o mesmo prefixo e vêm do mesmo AS vizinho, por isso o MED pode ser comparado. Cada linha só é lida se a anterior empatou: em negrito, quem continua; riscado, quem
        caiu ali; apagado, o que nem foi olhado. Ponha LOCAL_PREF 100 em todas e veja quem passa a decidir. Depois alongue o AS_PATH de B, como faz o <em>prepend</em>.
      </p>
    </div>
  );
}
