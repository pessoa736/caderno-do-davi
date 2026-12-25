"use client";
import { useId, useState } from "react";
import { Chip, HALO, Knob, Readout } from "./controls";
import { areaLongitudinal, areaSecao, comprimento, NERVURA, revolucoes, trechoEm, type Corte, type Revolucao } from "@/lib/eg";
import { fmt } from "@/lib/compare";

const S = 1.5; // px por mm
const CY = 92;
const X0 = 16;
const CX = 226; // centro da seção transversal
const x = (v: number) => X0 + v * S;

const raioFora = (r: Revolucao, i: number) => Math.max(...r.trechos[i].aneis.map((a) => a[1]));
const raioFuro = (r: Revolucao, i: number) => Math.min(...r.trechos[i].aneis.map((a) => a[0]));
/** O que há em volta do raio q no trecho i: nada, material ou nervura. */
const material = (r: Revolucao, i: number, q: number) => {
  const a = r.trechos[i]?.aneis.find(([a0, a1]) => q > a0 && q < a1);
  return !a ? "" : a[2] ? "nervura" : "material";
};

/** Vista de fora: contorno e degraus; com `ocultas`, também o furo e os rebaixos tracejados. */
function Externa({ r, ocultas, lados = [1, -1] }: { r: Revolucao; ocultas: boolean; lados?: number[] }) {
  const n = r.trechos.length;
  const els: React.ReactNode[] = [];
  for (const s of lados) {
    r.trechos.forEach((t, i) => {
      const R = raioFora(r, i);
      els.push(<line key={`h${s}${i}`} x1={x(t.x0)} x2={x(t.x1)} y1={CY - s * R * S} y2={CY - s * R * S} className="stroke-foreground" strokeWidth={2} strokeLinecap="round" />);
      const antes = i ? raioFora(r, i - 1) : 0;
      if (antes !== R) els.push(<line key={`v${s}${i}`} x1={x(t.x0)} x2={x(t.x0)} y1={CY} y2={CY - s * Math.max(R, antes) * S} className="stroke-foreground" strokeWidth={2} strokeLinecap="round" />);
      if (i === n - 1) els.push(<line key={`f${s}`} x1={x(t.x1)} x2={x(t.x1)} y1={CY} y2={CY - s * R * S} className="stroke-foreground" strokeWidth={2} strokeLinecap="round" />);
      if (!ocultas) return;
      const trac = { className: "stroke-foreground", strokeWidth: 1, strokeDasharray: "4 3" } as const;
      const raios = new Set(t.aneis.flatMap(([a, b]) => [a, b]).filter((q) => q < R));
      for (const q of raios) els.push(<line key={`o${s}${i}-${q}`} x1={x(t.x0)} x2={x(t.x1)} y1={CY - s * q * S} y2={CY - s * q * S} {...trac} />);
      for (const [a, b, nerv] of t.aneis) if (nerv) for (const v of [t.x0, t.x1]) els.push(<line key={`on${s}${i}-${v}`} x1={x(v)} x2={x(v)} y1={CY - s * a * S} y2={CY - s * b * S} {...trac} />);
      const f0 = i ? raioFuro(r, i - 1) : 0, f1 = raioFuro(r, i);
      if (i && f0 !== f1) els.push(<line key={`oe${s}${i}`} x1={x(t.x0)} x2={x(t.x0)} y1={CY - s * Math.min(f0, f1) * S} y2={CY - s * Math.max(f0, f1) * S} {...trac} />);
    });
  }
  return <>{els}</>;
}

/** Vista cortada pelo eixo: hachura no material, nervura sem hachura, e as arestas que ficam atrás do plano. */
function Cortada({ r, hach, lados = [1, -1] }: { r: Revolucao; hach: string; lados?: number[] }) {
  const els: React.ReactNode[] = [];
  for (const s of lados) {
    r.trechos.forEach((t, i) => {
      for (const [a, b, nerv] of t.aneis) {
        const y0 = CY - s * (s > 0 ? b : a) * S;
        els.push(<rect key={`r${s}${i}-${a}`} x={x(t.x0)} y={y0} width={(t.x1 - t.x0) * S} height={(b - a) * S} fill={nerv ? "none" : `url(#${hach})`} />);
        for (const q of [a, b]) els.push(<line key={`l${s}${i}-${a}-${q}`} x1={x(t.x0)} x2={x(t.x1)} y1={CY - s * q * S} y2={CY - s * q * S} className="stroke-foreground" strokeWidth={2} strokeLinecap="round" />);
      }
    });
    // junções: linha onde o material muda de um trecho para o outro
    const raios = [...new Set([0, ...r.trechos.flatMap((t) => t.aneis.flatMap(([a, b]) => [a, b]))])].sort((a, b) => a - b);
    const xs = [...r.trechos.map((t) => t.x0), comprimento(r)];
    xs.forEach((v, i) =>
      raios.slice(1).forEach((q1, k) => {
        const q0 = raios[k], meio = (q0 + q1) / 2;
        const [antes, depois] = [material(r, i - 1, meio), material(r, i, meio)];
        // dentro do furo: as bordas de trás aparecem como linha até o maior raio de furo dos dois lados
        const furo = Math.max(i ? raioFuro(r, i - 1) : 0, i < r.trechos.length ? raioFuro(r, i) : 0);
        const mudaFuro = i === 0 || i === r.trechos.length || raioFuro(r, i - 1) !== raioFuro(r, i);
        // aro da polia: a borda de trás aparece entre as nervuras
        const aro = r.id === "polia" && (v === 15 || v === 45) && q0 >= 22 && q1 <= 44;
        if (antes !== depois || (mudaFuro && q1 <= furo) || aro)
          els.push(<line key={`j${s}${i}-${k}`} x1={x(v)} x2={x(v)} y1={CY - s * q0 * S} y2={CY - s * q1 * S} className="stroke-foreground" strokeWidth={2} strokeLinecap="round" />);
      }),
    );
  }
  return <>{els}</>;
}

export default function CorteBucha() {
  const [ri, setRi] = useState(0);
  const [corte, setCorte] = useState<Corte>("externa");
  const [pos, setPos] = useState(60);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const hach = `h${id}`;
  const clip = `c${id}`;
  const r = revolucoes[ri];
  const L = comprimento(r);
  const xs = Math.min(pos, L - 1);
  const t = trechoEm(r, xs);
  const R = Math.max(...r.trechos.map((_, i) => raioFora(r, i)));
  // corte parcial: a ponta direita, na metade de cima, limitada por uma linha à mão livre
  const p0 = ri === 0 ? 46 : 38;
  const topo = raioFora(r, r.trechos.length - 1);
  const onda = `M${x(p0)} ${CY} C${x(p0 - 4)} ${CY - topo * S * 0.3} ${x(p0 + 5)} ${CY - topo * S * 0.6} ${x(p0)} ${CY - topo * S}`;
  const area = corte === "parcial" ? null : areaLongitudinal(r, corte);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {revolucoes.map((k, i) => (
          <Chip key={k.id} on={i === ri} onClick={() => { setRi(i); setPos(i ? 50 : 60); }}>
            {k.nome}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-1">
        {(
          [
            ["externa", "sem corte"],
            ["total", "corte total"],
            ["meio", "meio corte"],
            ["parcial", "corte parcial"],
          ] as const
        ).map(([k, n]) => (
          <Chip key={k} on={corte === k} onClick={() => setCorte(k)}>
            {n}
          </Chip>
        ))}
      </div>
      <svg viewBox="0 0 312 202" className="w-full" role="img" aria-label={`${r.nome}: vista longitudinal, ${corte === "externa" ? "sem corte" : `com ${corte === "total" ? "corte total" : corte === "meio" ? "meio corte" : "corte parcial"}`}, e a seção A–A a ${xs} mm da ponta`}>
        <defs>
          <pattern id={hach} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" className="stroke-eg" strokeWidth="1.6" />
          </pattern>
          <clipPath id={clip}>
            <path d={`${onda} L${x(L) + 2} ${CY - topo * S - 2} L${x(L) + 2} ${CY} Z`} />
          </clipPath>
        </defs>
        {corte === "externa" && <Externa r={r} ocultas />}
        {corte === "total" && <Cortada r={r} hach={hach} />}
        {corte === "meio" && (
          <>
            <Cortada r={r} hach={hach} lados={[1]} />
            <Externa r={r} ocultas={false} lados={[-1]} />
          </>
        )}
        {corte === "parcial" && (
          <>
            <Externa r={r} ocultas />
            <g clipPath={`url(#${clip})`}>
              <rect x={x(p0 - 6)} y={CY - topo * S} width={(L - p0 + 6) * S} height={topo * S} className="fill-background" />
              <Cortada r={r} hach={hach} lados={[1]} />
            </g>
            <path d={onda} fill="none" className="stroke-foreground" strokeWidth={1} />
          </>
        )}
        {/* eixo e plano A–A: traço e ponto fino, com setas e letras */}
        <line x1={x(-6)} x2={x(L + 6)} y1={CY} y2={CY} className="stroke-foreground/70" strokeWidth={0.9} strokeDasharray="10 3 2 3" />
        <g className="stroke-bad" strokeWidth={0.9}>
          <line x1={x(xs)} x2={x(xs)} y1={CY - R * S - 9} y2={CY + R * S + 9} strokeDasharray="10 3 2 3" />
          {[-1, 1].map((s) => (
            <path key={s} d={`M${x(xs)} ${CY + s * (R * S + 9)} h9 m-4 -3 l4 3 l-4 3`} fill="none" strokeWidth={1.8} />
          ))}
        </g>
        {[-1, 1].map((s) => (
          <text key={s} x={x(xs) - 9} y={CY + s * (R * S + 9) + 3} fontSize={10} className="fill-bad font-semibold">
            A
          </text>
        ))}
        {/* seção A–A: só o material cortado */}
        <g transform={`translate(${CX} ${CY})`} data-secao="">
          {t.aneis
            .filter((a) => !a[2])
            .map(([a, b]) => (
              <path key={a} fillRule="evenodd" fill={`url(#${hach})`} className="stroke-foreground" strokeWidth={2} d={`M${b * S} 0 A${b * S} ${b * S} 0 1 0 ${-b * S} 0 A${b * S} ${b * S} 0 1 0 ${b * S} 0 Z M${a * S} 0 A${a * S} ${a * S} 0 1 0 ${-a * S} 0 A${a * S} ${a * S} 0 1 0 ${a * S} 0 Z`} />
            ))}
          {t.aneis
            .filter((a) => a[2])
            .flatMap(([a, b]) => Array.from({ length: NERVURA.n }, (_, k) => <rect key={`${a}-${k}`} x={(a - 1) * S} y={(-NERVURA.larg / 2) * S} width={(b - a + 2) * S} height={NERVURA.larg * S} transform={`rotate(${k * 90})`} fill={`url(#${hach})`} className="stroke-foreground" strokeWidth={2} />))}
          <line x1={-R * S - 5} x2={R * S + 5} className="stroke-foreground/70" strokeWidth={0.8} strokeDasharray="10 3 2 3" />
          <line y1={-R * S - 5} y2={R * S + 5} className="stroke-foreground/70" strokeWidth={0.8} strokeDasharray="10 3 2 3" />
        </g>
        <text x={CX} y={198} textAnchor="middle" fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
          SEÇÃO A–A
        </text>
        <text x={x(L / 2)} y={198} textAnchor="middle" fontSize={9} className="fill-muted-foreground stroke-background" {...HALO}>
          vista longitudinal
        </text>
      </svg>
      <Knob label="posição do plano A–A" value={xs} set={setPos} min={0} max={L - 1} step={1} unit="mm" />
      <p className="text-xs text-muted-foreground">Área com hachura, na peça real:</p>
      <Readout
        items={[
          ["vista", area === null ? "só ponta" : area === 0 ? "nenhuma" : `${fmt(area, 4)} mm²`],
          ["seção\u00A0A\u2060–\u2060A", `${fmt(areaSecao(r, xs), 4)} mm²`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        {ri === 0
          ? "Sem corte, o furo e o rebaixo viram tracejadas. O corte total mostra os dois; o meio corte mostra o interior em cima e o exterior embaixo, separados só pela linha de centro. As áreas são as da hachura. Arraste o plano A–A: a seção é o perfil naquele ponto, sem nada do que está atrás."
          : "No corte pelo eixo, as nervuras ficam sem hachura, para a polia não parecer um disco maciço. Leve o plano A–A até o meio (25 a 34 mm): cortadas de través, as mesmas nervuras recebem hachura."}
      </p>
    </div>
  );
}
