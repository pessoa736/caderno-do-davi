"use client";
import { useState } from "react";
import { Arrow, Knob, Readout, rad, deg } from "./controls";
import { fmt } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { Idx, IdxSvg } from "@/lib/idx";

const COLORS = ["text-chem", "text-stat", "text-hl"];

export default function SomaVetores() {
  const [f, setF] = useState([
    { F: 300, t: 30, on: true },
    { F: 200, t: 135, on: true },
    { F: 150, t: 260, on: false },
  ]);
  const [tipTail, setTipTail] = useState(true);
  const act = f.filter((x) => x.on);
  const comps = f.map((x) => ({ x: x.F * Math.cos(rad(x.t)), y: x.F * Math.sin(rad(x.t)) }));
  const Rx = f.reduce((s, x, i) => s + (x.on ? comps[i].x : 0), 0);
  const Ry = f.reduce((s, x, i) => s + (x.on ? comps[i].y : 0), 0);
  const Rm = Math.hypot(Rx, Ry);
  const Rt = ((deg(Math.atan2(Ry, Rx)) % 360) + 360) % 360;

  // escala automática para tudo caber
  let cx = 0, cy = 0, ext = Math.max(Rm, ...act.map((x) => x.F), 1);
  if (tipTail) for (let i = 0; i < f.length; i++) if (f[i].on) { cx += comps[i].x; cy += comps[i].y; ext = Math.max(ext, Math.hypot(cx, cy)); }
  const s = 130 / ext;
  const O = 160;
  const P = (x: number, y: number) => [O + x * s, O - y * s] as const;

  let ax = 0, ay = 0;
  const arrows = f.map((x, i) => {
    if (!x.on) return null;
    const start = tipTail ? [ax, ay] : [0, 0];
    const end = [start[0] + comps[i].x, start[1] + comps[i].y];
    if (tipTail) [ax, ay] = end;
    const [x1, y1] = P(start[0], start[1]);
    const [x2, y2] = P(end[0], end[1]);
    return <Arrow key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={COLORS[i]} />;
  });
  const [rx2, ry2] = P(Rx, Ry);

  const upd = (i: number, k: "F" | "t" | "on", v: number | boolean) => setF(f.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 320 320" className="mx-auto w-full max-w-sm">
        <line x1={10} y1={O} x2={310} y2={O} className="stroke-border" />
        <line x1={O} y1={10} x2={O} y2={310} className="stroke-border" />
        <text x={304} y={O - 4} className="fill-muted-foreground text-[10px]">x</text>
        <text x={O + 4} y={18} className="fill-muted-foreground text-[10px]">y</text>
        {arrows}
        <Arrow x1={O} y1={O} x2={rx2} y2={ry2} className="text-foreground" w={3.5} />
        <line x1={O} y1={ry2} x2={rx2} y2={ry2} className="stroke-muted-foreground" strokeDasharray="3 3" />
        <line x1={rx2} y1={O} x2={rx2} y2={ry2} className="stroke-muted-foreground" strokeDasharray="3 3" />
        <text x={rx2 + 4} y={ry2 - 4} className="fill-foreground text-[11px] font-bold"><IdxSvg texto="F_R" px={11} /></text>
      </svg>
      <label className="flex items-center gap-2 text-xs">
        <input type="checkbox" checked={tipTail} onChange={(e) => setTipTail(e.target.checked)} /> desenhar ponta-a-cauda (regra do polígono)
      </label>
      {f.map((x, i) => (
        <div key={i} className={cn("space-y-2 rounded-lg border p-2", !x.on && "border-dashed")}>
          <label className={cn("flex items-center gap-2 text-sm font-medium", COLORS[i])}>
            <input type="checkbox" checked={x.on} onChange={(e) => upd(i, "on", e.target.checked)} />F{i + 1}
            <span className="ml-auto font-mono text-xs text-muted-foreground">
              ({fmt(comps[i].x)}, {fmt(comps[i].y)}) N
            </span>
          </label>
          {x.on && (
            <>
              <Knob label="módulo" value={x.F} set={(v) => upd(i, "F", v)} min={0} max={500} step={5} unit="N" />
              <Knob label="ângulo a partir de +x (anti-horário)" value={x.t} set={(v) => upd(i, "t", v)} min={0} max={360} step={1} unit="°" />
            </>
          )}
        </div>
      ))}
      <Readout
        items={[
          ["ΣFx", `${fmt(Rx)} N`],
          ["ΣFy", `${fmt(Ry)} N`],
          ["|F_R|", `${fmt(Rm)} N`],
          ["θ_R", `${fmt(Rt)}°`],
          ["Σ|Fi|", `${fmt(act.reduce((a, x) => a + x.F, 0))} N`],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        <Idx>
          Compare |F_R| com Σ|Fi|: módulos só somam direto quando as forças são paralelas e de mesmo sentido.
        </Idx>
      </p>
    </div>
  );
}
