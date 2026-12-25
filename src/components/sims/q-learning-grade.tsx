"use client";
import { useMemo, useRef, useState } from "react";
import { Btn, HALO, Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { caminhoGuloso, episodioQ, gulosa, mundo as M, novoQ, qOtimo, rng, SETA, terminal } from "@/lib/dl";

const CEL = 62;
const X0 = 4;
const centro = (s: number) => [X0 + (s % M.colunas) * CEL + CEL / 2, 4 + Math.floor(s / M.colunas) * CEL + CEL / 2] as const;

export default function QLearningGrade() {
  const [alfa, setAlfa] = useState(0.5);
  const [gama, setGama] = useState(0.9);
  const [eps, setEps] = useState(0.2);
  const Q = useRef(novoQ(M));
  const sorteio = useRef(rng(1));
  const [ep, setEp] = useState(0);
  const [ultimo, setUltimo] = useState<{ retorno: number; passos: number; caminho: number[] } | null>(null);
  const otimo = useMemo(() => qOtimo(M, gama), [gama]);

  const rodar = (n: number) => {
    let u = null;
    for (let i = 0; i < n; i++) u = episodioQ(M, Q.current, { alfa, gama, eps }, sorteio.current);
    setUltimo(u);
    setEp((e) => e + n);
  };
  const zerar = () => {
    Q.current = novoQ(M);
    sorteio.current = rng(1);
    setUltimo(null);
    setEp(0);
  };

  const V = Q.current.map((q) => Math.max(...q));
  const guloso = caminhoGuloso(M, Q.current);
  const chega = guloso[guloso.length - 1] === M.meta;
  const vOt = Math.max(...otimo[M.inicio]);
  const W = X0 * 2 + M.colunas * CEL;
  const H = 8 + M.linhas * CEL;
  const caminho = ultimo?.caminho ?? [];

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-3">
        <Knob label="α (passo)" value={alfa} set={setAlfa} min={0.05} max={1} step={0.05} />
        <Knob label="γ (desconto)" value={gama} set={setGama} min={0.5} max={0.99} step={0.01} />
        <Knob label="ε (exploração)" value={eps} set={setEps} min={0} max={0.5} step={0.05} />
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Btn onClick={() => rodar(1)}>+1 episódio</Btn>
        <Btn onClick={() => rodar(10)}>+10</Btn>
        <Btn onClick={() => rodar(100)}>+100</Btn>
        <Btn onClick={() => rodar(1000)}>+1000</Btn>
        <Btn onClick={zerar}>Zerar</Btn>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-xs" role="img" aria-label="Mundo de grade com o valor aprendido de cada casa, a ação gulosa e o caminho do último episódio">
        {V.map((v, s) => {
          const x = X0 + (s % M.colunas) * CEL;
          const y = 4 + Math.floor(s / M.colunas) * CEL;
          const parede = s === M.parede;
          const cls = parede ? "fill-foreground/70" : s === M.meta ? "fill-ok" : s === M.buraco ? "fill-bad" : v >= 0 ? "fill-ok" : "fill-bad";
          const op = parede ? 0.85 : terminal(M, s) ? 1 : Math.min(0.75, Math.abs(v));
          return (
            <g key={s}>
              <rect x={x + 1} y={y + 1} width={CEL - 2} height={CEL - 2} rx={4} className="fill-muted" />
              <rect x={x + 1} y={y + 1} width={CEL - 2} height={CEL - 2} rx={4} className={cls} fillOpacity={op} />
              {s === M.meta && <text x={x + CEL / 2} y={y + CEL / 2 + 5} textAnchor="middle" className="fill-background text-[14px] font-bold">+1</text>}
              {s === M.buraco && <text x={x + CEL / 2} y={y + CEL / 2 + 5} textAnchor="middle" className="fill-background text-[14px] font-bold">−1</text>}
              {!parede && !terminal(M, s) && (
                <>
                  <text x={x + CEL / 2} y={y + (s === M.inicio ? 34 : 28)} textAnchor="middle" className="fill-foreground stroke-background text-[18px]" {...HALO}>
                    {Q.current[s].some((q) => q !== 0) ? SETA[gulosa(Q.current[s])] : "·"}
                  </text>
                  <text x={x + CEL / 2} y={y + CEL - 9} textAnchor="middle" className="fill-foreground stroke-background font-mono text-[10px]" {...HALO}>
                    {fmt(v, 2)}
                  </text>
                </>
              )}
              {s === M.inicio && <text x={x + 5} y={y + 11} className="fill-foreground stroke-background text-[9px]" {...HALO}>início</text>}
            </g>
          );
        })}
        {caminho.length > 1 && (
          <polyline
            points={caminho.map((s) => centro(s).join(",")).join(" ")}
            className="fill-none stroke-hl"
            strokeWidth={3}
            strokeOpacity={0.8}
            strokeLinejoin="round"
          />
        )}
      </svg>
      <Readout
        items={[
          ["episódios", String(ep)],
          ["passos do último", ultimo ? String(ultimo.passos) : "—"],
          ["G do último", ultimo ? fmt(ultimo.retorno, 3) : "—"],
          ["V(início)", fmt(V[M.inicio], 3)],
          ["V*(início)", fmt(vOt, 4)],
          ["guloso chega à meta", chega ? "sim" : "não"],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Cada passo custa −0,04; a meta dá +1 e o buraco −1. A cor e o número de cada casa são o maior Q dela; a seta, a ação gulosa. A linha ocre é o caminho do
        último episódio, com exploração. O valor sai da meta e se espalha para trás um passo por episódio. V* é o valor ótimo, calculado pela equação de Bellman com
        o mundo conhecido; o Q-learning não usa esse número, só a experiência.
      </p>
    </div>
  );
}
