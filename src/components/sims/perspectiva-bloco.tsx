"use client";
import { useState } from "react";
import { Chip, HALO, Knob, Readout } from "./controls";
import { distPapel, eixosCirculo, noPapel, type Metodo } from "@/lib/eg";
import { caminho } from "@/lib/calculo";
import { fmt } from "@/lib/compare";

const W = 300;
const H = 200;
const D = 24; // furo na face da frente, em mm
const FATOR: Record<number, number> = { 30: 2 / 3, 45: 1 / 2, 60: 1 / 3 };
type P3 = [number, number, number];

export default function PerspectivaBloco() {
  const [m, setM] = useState<Metodo>("desenho");
  const [L, setL] = useState(60);
  const [P, setP] = useState(40);
  const [A, setA] = useState(40);
  const [ang, setAng] = useState(45);
  const [fator, setFator] = useState(0.5);
  const cav = m === "cavaleira";
  const f = (p: P3) => noPapel(m, p[0], p[1], p[2], ang, fator);
  const cantos: P3[] = [0, L].flatMap((x) => [0, P].flatMap((y) => [0, A].map((z) => [x, y, z] as P3)));
  const ps = cantos.map(f);
  const [x0, x1] = [Math.min(...ps.map((p) => p[0])), Math.max(...ps.map((p) => p[0]))];
  const [y0, y1] = [Math.min(...ps.map((p) => p[1])), Math.max(...ps.map((p) => p[1]))];
  const S = 1.35; // px por mm, fixo: assim dá para ver o desenho crescer e encolher
  const t = (p: P3): [number, number] => {
    const q = f(p);
    return [W / 2 + (q[0] - (x0 + x1) / 2) * S, H / 2 - (q[1] - (y0 + y1) / 2) * S];
  };
  const face = (k: P3[], cor: string, op: number) => (
    <polygon points={k.map((p) => t(p).join(",")).join(" ")} className={`${cor} stroke-foreground`} fillOpacity={op} strokeWidth={2} strokeLinejoin="round" />
  );
  const lado = cav ? L : 0; // a lateral visível: direita na cavaleira, esquerda nesta isométrica
  const furo = Array.from({ length: 73 }, (_, i): P3 => {
    const a = (i * Math.PI) / 36;
    return [L / 2 + (D / 2) * Math.cos(a), 0, A / 2 + (D / 2) * Math.sin(a)];
  });
  const papel = (a: P3, b: P3) => distPapel(f(a), f(b));
  const diagReal = Math.hypot(L, A);
  const diag = papel([0, 0, 0], [L, 0, A]);
  const [maior, menor] = eixosCirculo(m, D);
  const cota = (a: P3, b: P3, dx: number, dy: number, ancora: "start" | "middle" | "end") => {
    const [p, q] = [t(a), t(b)];
    return (
      <text x={(p[0] + q[0]) / 2 + dx} y={(p[1] + q[1]) / 2 + dy} textAnchor={ancora} fontSize={10} className="fill-foreground stroke-background" {...HALO}>
        {fmt(papel(a, b), 3)}
      </text>
    );
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        <Chip on={m === "desenho"} onClick={() => setM("desenho")}>
          desenho isométrico
        </Chip>
        <Chip on={m === "projecao"} onClick={() => setM("projecao")}>
          projeção isométrica
        </Chip>
        <Chip on={cav} onClick={() => setM("cavaleira")}>
          cavaleira
        </Chip>
      </div>
      {cav && (
        <div className="flex flex-wrap gap-1">
          {[30, 45, 60].map((a) => (
            <Chip key={a} on={ang === a && Math.abs(fator - FATOR[a]) < 0.01} onClick={() => { setAng(a); setFator(FATOR[a]); }}>
              {a}° com {a === 30 ? "2/3" : a === 45 ? "1/2" : "1/3"}
            </Chip>
          ))}
          <Chip on={fator === 1} onClick={() => setFator(1)}>
            sem reduzir
          </Chip>
        </div>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Bloco de ${L} por ${P} por ${A} mm em ${cav ? "cavaleira" : m === "desenho" ? "desenho isométrico" : "projeção isométrica"}, com um furo na face da frente`}>
        {face([[0, 0, A], [L, 0, A], [L, P, A], [0, P, A]], "fill-hl", 0.3)}
        {face([[lado, 0, 0], [lado, P, 0], [lado, P, A], [lado, 0, A]], "fill-stat", 0.3)}
        {face([[0, 0, 0], [L, 0, 0], [L, 0, A], [0, 0, A]], "fill-eg", 0.22)}
        <path d={caminho(furo.map(t))} fill="none" className="stroke-foreground" strokeWidth={1.8} />
        <line x1={t([0, 0, 0])[0]} y1={t([0, 0, 0])[1]} x2={t([L, 0, A])[0]} y2={t([L, 0, A])[1]} className="stroke-bad" strokeDasharray="5 3" strokeWidth={1.4} />
        {cota([0, 0, 0], [L, 0, 0], cav ? 0 : 8, 13, cav ? "middle" : "start")}
        {cav ? cota([L, 0, 0], [L, P, 0], 6, 10, "start") : cota([0, 0, 0], [0, P, 0], -8, 13, "end")}
        {cota([cav ? 0 : L, 0, 0], [cav ? 0 : L, 0, A], cav ? -6 : 6, 3, cav ? "end" : "start")}
      </svg>
      <div className="grid gap-2 sm:grid-cols-3">
        <Knob label="largura" value={L} set={setL} min={30} max={90} step={5} unit="mm" />
        <Knob label="profundidade" value={P} set={setP} min={10} max={70} step={5} unit="mm" />
        <Knob label="altura" value={A} set={setA} min={30} max={70} step={5} unit="mm" />
      </div>
      <Readout
        items={[
          ["diag. real", `${fmt(diagReal, 3)} mm`],
          ["diag. papel", `${fmt(diag, 3)} mm`],
          [`furo Ø${D}`, Math.abs(maior - menor) < 1e-6 ? "círculo" : `${fmt(maior, 2)}\u00A0×\u00A0${fmt(menor, 2)}`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Os números no desenho são o que a régua mede no papel. No desenho isométrico, as três arestas saem com a medida real e a diagonal vermelha não. Na projeção verdadeira, tudo
        encolhe por 0,816, e o eixo maior do furo fica igual ao diâmetro real. Na cavaleira, a frente inteira sai em verdadeira grandeza, com a diagonal e o furo certos, e só a
        profundidade muda. Com “sem reduzir”, a peça parece funda demais.
      </p>
    </div>
  );
}
