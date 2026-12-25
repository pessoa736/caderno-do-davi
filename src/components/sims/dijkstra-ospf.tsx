"use client";
import { useState } from "react";
import { Btn, HALO, Knob, Readout } from "./controls";
import { caminho, custoDe, dijkstra, menosSaltos, type Enlace } from "@/lib/redes";
import { cn } from "@/lib/utils";

const W = 300;
const H = 200;
const POS: Record<string, [number, number]> = { R1: [34, 100], R2: [120, 36], R3: [120, 164], R4: [200, 120], R5: [266, 52] };
const INICIO: Enlace[] = [
  { a: "R1", b: "R2", custo: 10 },
  { a: "R1", b: "R3", custo: 1 },
  { a: "R3", b: "R4", custo: 1 },
  { a: "R4", b: "R2", custo: 1 },
  { a: "R2", b: "R5", custo: 1 },
  { a: "R4", b: "R5", custo: 10 },
];
const nome = (e: Enlace) => `${e.a}–${e.b}`;
const usa = (c: string[] | null, e: Enlace) => !!c && c.some((v, i) => i > 0 && ((c[i - 1] === e.a && v === e.b) || (c[i - 1] === e.b && v === e.a)));

export default function DijkstraOspf() {
  const [es, setEs] = useState(INICIO);
  const [sel, setSel] = useState(0);
  const [k, setK] = useState(1);
  const passos = dijkstra(es, "R1");
  const n = Math.min(k, passos.length);
  const p = passos[n - 1];
  const fim = n === passos.length;
  const ospf = fim ? caminho(p.via, "R1", "R5") : null;
  const rip = fim && ospf ? menosSaltos(es, "R1", "R5") : null;
  const muda = (e: Partial<Enlace>) => {
    setEs(es.map((x, i) => (i === sel ? { ...x, ...e } : x)));
    setK(1);
  };
  const atual = es[sel];
  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="group" aria-label={`Rede com 5 roteadores; Dijkstra a partir de R1, passo ${n} de ${passos.length}: fixou ${p.fixado}`}>
        {es.map((e, i) => {
          const [x1, y1] = POS[e.a], [x2, y2] = POS[e.b];
          const arvore = p.via[e.a] === e.b || p.via[e.b] === e.a;
          const melhor = usa(ospf, e);
          return (
            <g key={nome(e)}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} className={melhor ? "stroke-ok" : arvore && !e.caiu ? "stroke-hl" : "stroke-foreground/35"} strokeWidth={melhor ? 5 : arvore && !e.caiu ? 3 : 1.6} strokeDasharray={e.caiu ? "3 5" : undefined} />
              <g onClick={() => setSel(i)} role="button" tabIndex={0} aria-label={`Enlace ${nome(e)}, ${e.caiu ? "derrubado" : `custo ${e.custo}`}`} aria-pressed={sel === i} onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); setSel(i); } }} className="cursor-pointer">
                <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r={18} fill="transparent" />
                <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r={11} className={cn("fill-background", sel === i ? "stroke-foreground" : "stroke-foreground/40")} strokeWidth={sel === i ? 2.4 : 1} />
                <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 4} textAnchor="middle" fontSize={11} className={e.caiu ? "fill-bad" : "fill-foreground"}>
                  {e.caiu ? "×" : e.custo}
                </text>
              </g>
            </g>
          );
        })}
        {Object.entries(POS).map(([r, [x, y]]) => {
          const fixo = p.fixos.includes(r);
          const d = p.dist[r];
          return (
            <g key={r}>
              <circle cx={x} cy={y} r={15} className={cn(fixo ? "fill-foreground" : "fill-background", r === p.fixado ? "stroke-hl" : "stroke-foreground")} strokeWidth={r === p.fixado ? 4 : 1.8} />
              <text x={x} y={y + 4} textAnchor="middle" fontSize={11} className={fixo ? "fill-background" : "fill-foreground"}>
                {r}
              </text>
              <text x={x} y={y + (y > 100 ? 29 : -21)} textAnchor="middle" fontSize={11} className="fill-foreground stroke-background font-semibold" {...HALO}>
                {d === undefined ? "∞" : d}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap items-center gap-2">
        <Btn onClick={() => setK(n - 1)} disabled={n === 1}>
          passo anterior
        </Btn>
        <Btn onClick={() => setK(n + 1)} disabled={fim}>
          próximo passo
        </Btn>
        <span className="text-xs text-muted-foreground" aria-live="polite">
          {n} de {passos.length}: fixa {p.fixado}
          {n > 1 && `, por ${p.via[p.fixado]}, com custo ${p.dist[p.fixado]}`}
        </span>
      </div>
      <Knob label={`custo do enlace ${nome(atual)}`} value={atual.custo} set={(v) => muda({ custo: v })} min={1} max={20} />
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => muda({ caiu: !atual.caiu })}>{atual.caiu ? "religar" : "derrubar"} {nome(atual)}</Btn>
        <Btn onClick={() => { setEs(INICIO); setK(1); }}>rede do exemplo</Btn>
      </div>
      <Readout
        items={[
          ["OSPF até R5", !fim ? "?" : ospf ? `custo ${custoDe(es, ospf)}` : "sem rota"],
          ["RIP até R5", !fim ? "?" : rip ? `${rip.length - 1} saltos` : "sem rota"],
        ]}
      />
      {fim && ospf && rip && (
        <p className="text-xs" aria-live="polite">
          OSPF: <strong>{ospf.join(" → ")}</strong>. RIP: <strong>{rip.join(" → ")}</strong>
          {ospf.join() === rip.join() ? ": aqui os dois concordam." : `, que no OSPF custaria ${custoDe(es, rip)}.`}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        O número ao lado do roteador é a menor distância conhecida até agora. Roteador pintado está fixado: a distância dele não muda mais. Vá até o fim, depois toque num custo e mude-o. O melhor caminho até
        R5 dá mais saltos que o do RIP, e mesmo assim custa menos.
      </p>
    </div>
  );
}
