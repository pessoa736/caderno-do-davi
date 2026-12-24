"use client";
import { useState } from "react";
import { Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { Idx } from "@/lib/idx";

// Perfil I simétrico (medidas em mm): duas mesas bf × tf e uma alma tw × hw.
export default function PerfilI() {
  const [bf, setBf] = useState(100);
  const [tf, setTf] = useState(10);
  const [hw, setHw] = useState(80);
  const [tw0, setTw] = useState(10);
  const tw = Math.min(tw0, bf);

  const h = hw + 2 * tf;
  const A = 2 * bf * tf + hw * tw;
  const d = hw / 2 + tf / 2; // do eixo centroidal ao centro de cada mesa
  const Iprop = (2 * bf * tf ** 3) / 12; // Ī próprio das duas mesas
  const Ist = 2 * bf * tf * d * d; // Steiner das duas mesas
  const Ialma = (tw * hw ** 3) / 12;
  const Ix = Iprop + Ist + Ialma;
  const Iy = (2 * tf * bf ** 3) / 12 + (hw * tw ** 3) / 12;
  const beq = A / h; // retângulo maciço de mesma área e mesma altura
  const Ieq = (beq * h ** 3) / 12;
  const cm4 = (v: number) => `${fmt(v / 1e4)} cm⁴`;

  // desenho
  const sc = Math.min(175 / h, 140 / Math.max(bf, beq));
  const cx0 = 92;
  const cy0 = 120;
  const top = cy0 - (h * sc) / 2;
  const sb = 150 / Math.max(Ix, Ieq);
  const baseY = 228;
  const bar = (x: number, parts: { v: number; cls: string }[]) => {
    let y = baseY;
    return parts.map((p, i) => {
      const hh = p.v * sb;
      y -= hh;
      return <rect key={i} x={x} y={y} width={42} height={hh} className={p.cls} />;
    });
  };

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 330 262" className="mx-auto w-full max-w-md">
        {/* retângulo equivalente (mesma área e altura) */}
        <rect x={cx0 - (beq * sc) / 2} y={top} width={beq * sc} height={h * sc} className="fill-none stroke-muted-foreground" strokeDasharray="4 3" />
        {/* perfil */}
        <rect x={cx0 - (bf * sc) / 2} y={top} width={bf * sc} height={tf * sc} className="fill-stat/30 stroke-stat" />
        <rect x={cx0 - (bf * sc) / 2} y={top + (h - tf) * sc} width={bf * sc} height={tf * sc} className="fill-stat/30 stroke-stat" />
        <rect x={cx0 - (tw * sc) / 2} y={top + tf * sc} width={tw * sc} height={hw * sc} className="fill-chem/30 stroke-chem" />
        {/* eixo centroidal e a distância d */}
        <line x1={cx0 - (Math.max(bf, beq) * sc) / 2 - 8} y1={cy0} x2={cx0 + (Math.max(bf, beq) * sc) / 2 + 8} y2={cy0} className="stroke-hl" strokeDasharray="5 3" strokeWidth={1.5} />
        <text x={cx0 + (Math.max(bf, beq) * sc) / 2 + 10} y={cy0 + 3} className="fill-hl text-[10px] font-bold">
          x
        </text>
        <line x1={cx0 - tw * sc * 0.5 - 8} y1={cy0} x2={cx0 - tw * sc * 0.5 - 8} y2={top + (tf * sc) / 2} className="stroke-foreground" />
        <text x={cx0 - tw * sc * 0.5 - 13} y={(cy0 + top + (tf * sc) / 2) / 2 + 3} textAnchor="end" className="fill-foreground text-[10px] font-bold">
          d
        </text>
        <text x={cx0} y={top + h * sc + 14} textAnchor="middle" className="fill-muted-foreground text-[9px]">
          tracejado cinza: retângulo de mesma área
        </text>
        {/* barras de Ī_x */}
        {bar(196, [
          { v: Ialma, cls: "fill-chem" },
          { v: Iprop, cls: "fill-hl" },
          { v: Ist, cls: "fill-stat" },
        ])}
        {bar(262, [{ v: Ieq, cls: "fill-muted-foreground/60" }])}
        <text x={217} y={baseY - Ix * sb - 4} textAnchor="middle" className="fill-foreground text-[9px] font-bold">
          {fmt(Ix / 1e4)}
        </text>
        <text x={283} y={baseY - Ieq * sb - 4} textAnchor="middle" className="fill-foreground text-[9px] font-bold">
          {fmt(Ieq / 1e4)}
        </text>
        <text x={217} y={baseY + 12} textAnchor="middle" className="fill-foreground text-[10px]">
          perfil I
        </text>
        <text x={283} y={baseY + 12} textAnchor="middle" className="fill-foreground text-[10px]">
          retângulo
        </text>
        <g className="text-[9px]">
          <rect x={196} y={10} width={8} height={8} className="fill-stat" />
          <text x={208} y={17.5} className="fill-foreground">
            A·d² das mesas
          </text>
          <rect x={196} y={23} width={8} height={8} className="fill-hl" />
          <text x={208} y={30.5} className="fill-foreground">
            Ī próprio das mesas
          </text>
          <rect x={196} y={36} width={8} height={8} className="fill-chem" />
          <text x={208} y={43.5} className="fill-foreground">
            Ī da alma
          </text>
        </g>
      </svg>
      <Knob label="largura das mesas b_f" value={bf} set={setBf} min={40} max={160} step={5} unit="mm" />
      <Knob label="espessura das mesas t_f" value={tf} set={setTf} min={4} max={30} step={1} unit="mm" />
      <Knob label="altura da alma h_w" value={hw} set={setHw} min={40} max={160} step={5} unit="mm" />
      <Knob label="espessura da alma t_w" value={tw} set={setTw} min={4} max={30} step={1} unit="mm" />
      <Readout
        items={[
          ["A", `${fmt(A / 100)} cm²`],
          ["altura total", `${fmt(h / 10)} cm`],
          ["Ī_x", cm4(Ix)],
          ["A·d² das mesas", cm4(Ist)],
          ["Ī próprio das mesas", cm4(Iprop)],
          ["Ī da alma", cm4(Ialma)],
          ["Ī_x do retângulo", cm4(Ieq)],
          ["Ī_x / Ī_retângulo", `${fmt(Ix / Ieq)}×`],
          ["Ī_y", cm4(Iy)],
          ["Ī_x / Ī_y", `${fmt(Ix / Iy)}×`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        <Idx>
          Ī_x = 2·(b_f·t_f³/12 + b_f·t_f·d²) + t_w·h_w³/12, com d = (h_w + t_f)/2. O retângulo de comparação tem a mesma área e a mesma altura total, então usa a mesma quantidade
          de material. Repare quanto do I_x vem do termo A·d² das mesas: é o material longe do eixo.
        </Idx>
      </p>
    </div>
  );
}
