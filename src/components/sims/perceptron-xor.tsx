"use client";
import { useState } from "react";
import { Btn, Chip, HALO, Knob, Readout } from "./controls";
import { acertos, corrigir, ENTRADAS, LOGICAS, saidaDegrau, treinarPerceptron, type Logica, type Neuronio } from "@/lib/dl";

const W = 300;
const H = 230;
const A = -0.6;
const B = 1.6;
const px = (x: number) => 30 + ((x - A) / (B - A)) * (W - 40);
const py = (y: number) => H - 24 - ((y - A) / (B - A)) * (H - 34);
const N = 44; // malha que pinta o lado em que a saída é 1
const ZERO: Neuronio = { w: [0, 0], b: 0 };
// a solução clássica do XOR: um neurônio faz o OR, outro o AND, e a saída é OR e não AND
const OCULTA: Neuronio[] = [{ w: [1, 1], b: -0.5 }, { w: [1, 1], b: -1.5 }];

/** pontas da reta w·x + b = 0 dentro do gráfico */
function reta({ w, b }: Neuronio): [number, number, number, number] | null {
  if (Math.abs(w[0]) < 1e-9 && Math.abs(w[1]) < 1e-9) return null;
  const ps: [number, number][] = [];
  if (Math.abs(w[1]) > 1e-9) for (const x of [A, B]) ps.push([x, -(b + w[0] * x) / w[1]]);
  if (Math.abs(w[0]) > 1e-9) for (const y of [A, B]) ps.push([-(b + w[1] * y) / w[0], y]);
  const d = ps.filter(([x, y]) => x >= A - 1e-9 && x <= B + 1e-9 && y >= A - 1e-9 && y <= B + 1e-9);
  const q = d.find(([x, y]) => Math.hypot(x - d[0][0], y - d[0][1]) > 1e-6);
  return q ? [d[0][0], d[0][1], q[0], q[1]] : null;
}

export default function PerceptronXor() {
  const [f, setF] = useState<Logica>("AND");
  const [n, setN] = useState<Neuronio>({ w: [1, -0.5], b: -0.3 });
  const [prox, setProx] = useState(0);
  const [cont, setCont] = useState(0);
  const [msg, setMsg] = useState("");
  const [oculta, setOculta] = useState(false);
  const alvo = LOGICAS[f];
  const saida = (x: [number, number]) => (oculta ? (saidaDegrau(OCULTA[0], x) && !saidaDegrau(OCULTA[1], x) ? 1 : 0) : saidaDegrau(n, x));
  const certos = oculta ? ENTRADAS.filter((x, i) => saida(x) === alvo[i]).length : acertos(n, alvo);
  const muda = (k: Neuronio) => {
    setN(k);
    setMsg("");
  };
  const um = () => {
    const r = corrigir(n, alvo, 1, prox);
    if (!r) return setMsg("Nenhum erro: a regra não muda mais nada.");
    setN(r.n);
    setProx(r.i);
    setCont(cont + 1);
    setMsg("");
  };
  const tudo = () => {
    const r = treinarPerceptron(ZERO, alvo, 1, 100);
    setN(r.n);
    setProx(0);
    setCont(r.correcoes);
    setMsg(r.convergiu ? `Do zero, acertou os quatro depois de ${r.correcoes} correções.` : "100 correções e continua errando: nenhuma reta separa essas classes.");
  };
  const c = (B - A) / N;
  const retas = (oculta ? OCULTA : [n]).map(reta);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {(Object.keys(LOGICAS) as Logica[]).map((k) => (
          <Chip key={k} on={f === k} onClick={() => { setF(k); setCont(0); setProx(0); setMsg(""); if (k !== "XOR") setOculta(false); }}>
            {k}
          </Chip>
        ))}
        {f === "XOR" && (
          <Chip on={oculta} onClick={() => { setOculta(!oculta); setMsg(""); }}>
            com camada oculta
          </Chip>
        )}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${f}: ${certos} de 4 pontos no lado certo da fronteira`}>
        {Array.from({ length: N * N }, (_, k) => {
          const x = A + ((k % N) + 0.5) * c;
          const y = A + (Math.floor(k / N) + 0.5) * c;
          return saida([x, y]) ? <rect key={k} x={px(x - c / 2)} y={py(y + c / 2)} width={px(c) - px(0)} height={py(0) - py(c)} shapeRendering="crispEdges" className="fill-ok" fillOpacity={0.22} /> : null;
        })}
        {[0, 1].map((v) => (
          <g key={v}>
            <line x1={px(v)} x2={px(v)} y1={py(A)} y2={py(B)} className="stroke-foreground/20" />
            <line y1={py(v)} y2={py(v)} x1={px(A)} x2={px(B)} className="stroke-foreground/20" />
            <text x={px(v)} y={H - 10} textAnchor="middle" fontSize={10} className="fill-muted-foreground">
              {v}
            </text>
            <text x={24} y={py(v) + 3} textAnchor="end" fontSize={10} className="fill-muted-foreground">
              {v}
            </text>
          </g>
        ))}
        {retas.map((r, i) => r && <line key={i} x1={px(r[0])} y1={py(r[1])} x2={px(r[2])} y2={py(r[3])} className="stroke-hl" strokeWidth={2.5} />)}
        {ENTRADAS.map((x, i) => {
          const ok = saida(x) === alvo[i];
          return (
            <g key={i}>
              <circle cx={px(x[0])} cy={py(x[1])} r={9} className={alvo[i] ? "fill-foreground stroke-foreground" : "fill-background stroke-foreground"} strokeWidth={2.2} />
              {!ok && <path d={`M${px(x[0]) - 15} ${py(x[1]) - 15} l30 30 m0 -30 l-30 30`} className="stroke-bad" strokeWidth={2.5} />}
              <text x={px(x[0]) + 14} y={py(x[1]) - 10} fontSize={10} className="fill-foreground stroke-background" {...HALO}>
                deve dar {alvo[i]}
              </text>
            </g>
          );
        })}
        <text x={W - 8} y={H - 10} textAnchor="end" fontSize={10} className="fill-muted-foreground">
          x₁
        </text>
        <text x={10} y={14} fontSize={10} className="fill-muted-foreground">
          x₂
        </text>
      </svg>
      {!oculta && (
        <>
          <div className="grid gap-2 sm:grid-cols-3">
            <Knob label="peso w₁" value={n.w[0]} set={(v) => muda({ ...n, w: [v, n.w[1]] })} min={-3} max={3} step={0.1} />
            <Knob label="peso w₂" value={n.w[1]} set={(v) => muda({ ...n, w: [n.w[0], v] })} min={-3} max={3} step={0.1} />
            <Knob label="viés b" value={n.b} set={(v) => muda({ ...n, b: v })} min={-4} max={4} step={0.1} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Btn onClick={um}>corrigir 1 erro</Btn>
            <Btn onClick={tudo}>treinar do zero</Btn>
          </div>
        </>
      )}
      <Readout items={[["acertos", `${certos} de 4`], ["correções", oculta ? "—" : String(cont)]]} />
      <p className="min-h-4 text-xs font-medium" aria-live="polite">
        {msg}
      </p>
      <p className="text-xs text-muted-foreground">
        Bolinha cheia deve dar 1; vazia, 0. A região pintada é onde o neurônio responde 1. No AND, no OR e no NAND uma reta basta. No XOR, tente à mão: sempre sobra um erro. A camada
        oculta resolve com duas retas, uma para o OR e outra para o AND, e a resposta é a faixa entre elas.
      </p>
    </div>
  );
}
