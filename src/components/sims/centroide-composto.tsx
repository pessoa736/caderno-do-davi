"use client";
import { useState } from "react";
import { Knob, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { Idx, IdxSvg } from "@/lib/idx";

const W = 40; // largura da chapa (cm)
const H = 30; // altura da chapa (cm)
const K = 7; // px por cm
const X0 = 30; // canto inferior esquerdo da chapa, em px
const Y0 = 232;
const px = (x: number) => X0 + x * K;
const py = (y: number) => Y0 - y * K;

export default function CentroideComposto() {
  const [modo, setModo] = useState<"furo" | "reforco">("furo");
  const [r, setR] = useState(5);
  const [cx0, setCx] = useState(30);
  const [cy0, setCy] = useState(15);
  // o círculo nunca sai da chapa
  const cx = Math.min(Math.max(cx0, r), W - r);
  const cy = Math.min(Math.max(cy0, r), H - r);

  const s = modo === "furo" ? -1 : 1;
  const A1 = W * H;
  const A2 = s * Math.PI * r * r;
  const A = A1 + A2;
  const Qy = A1 * (W / 2) + A2 * cx; // Σ A·x
  const Qx = A1 * (H / 2) + A2 * cy; // Σ A·y
  const xC = Qy / A;
  const yC = Qx / A;
  const res = A1 * (W / 2 - xC) + A2 * (cx - xC); // Σ A·(x − x_C): zero por definição do centroide

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 330 255" className="mx-auto w-full max-w-md">
        <rect x={px(0)} y={py(H)} width={W * K} height={H * K} className="fill-muted stroke-foreground" />
        <circle
          cx={px(cx)}
          cy={py(cy)}
          r={r * K}
          className={modo === "furo" ? "fill-background stroke-foreground" : "fill-stat/30 stroke-stat"}
          strokeWidth={1.5}
          strokeDasharray={modo === "furo" ? "4 3" : undefined}
        />
        {/* centroides das duas partes e a reta que passa por eles */}
        <line x1={px(W / 2)} y1={py(H / 2)} x2={px(cx)} y2={py(cy)} className="stroke-muted-foreground" strokeDasharray="2 3" />
        <circle cx={px(W / 2)} cy={py(H / 2)} r={3} className="fill-none stroke-muted-foreground" strokeWidth={1.5} />
        <circle cx={px(cx)} cy={py(cy)} r={3} className="fill-none stroke-muted-foreground" strokeWidth={1.5} />
        {/* guias do centroide composto */}
        <line x1={px(xC)} y1={py(yC)} x2={px(xC)} y2={py(0)} className="stroke-hl" strokeDasharray="3 3" />
        <line x1={px(xC)} y1={py(yC)} x2={px(0)} y2={py(yC)} className="stroke-hl" strokeDasharray="3 3" />
        <circle cx={px(xC)} cy={py(yC)} r={5.5} className="fill-hl stroke-foreground" strokeWidth={1.5} />
        <text x={px(xC)} y={py(0) + 13} textAnchor="middle" className="fill-foreground text-[10px] font-bold">
          <IdxSvg texto={`x_C = ${fmt(xC)}`} px={10} />
        </text>
        <text x={px(0) + 3} y={py(yC) - 4} className="fill-foreground text-[10px] font-bold">
          <IdxSvg texto={`y_C = ${fmt(yC)}`} px={10} />
        </text>
        <text x={px(0)} y={py(H) - 5} className="fill-muted-foreground text-[10px]">
          y
        </text>
        <text x={px(W) + 4} y={py(0) + 4} className="fill-muted-foreground text-[10px]">
          x
        </text>
      </svg>
      <div className="grid grid-cols-2 gap-2">
        {(["furo", "reforco"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setModo(m)}
            className={cn("h-10 rounded-lg border text-sm", modo === m ? "border-stat bg-stat/15 font-medium" : "hover:bg-accent")}
          >
            {m === "furo" ? "Furo (área negativa)" : "Reforço (área positiva)"}
          </button>
        ))}
      </div>
      <Knob label="raio do círculo" value={r} set={setR} min={2} max={14} step={0.5} unit="cm" />
      <Knob label="x do centro do círculo" value={cx} set={setCx} min={2} max={38} step={0.5} unit="cm" />
      <Knob label="y do centro do círculo" value={cy} set={setCy} min={2} max={28} step={0.5} unit="cm" />
      <Readout
        items={[
          ["A total", `${fmt(A)} cm²`],
          ["x_C", `${fmt(xC)} cm`],
          ["y_C", `${fmt(yC)} cm`],
          ["x_C − centro da placa", `${fmt(xC - W / 2)} cm`],
          ["Σ A·x", `${fmt(Qy)} cm³`],
          ["Σ A·y", `${fmt(Qx)} cm³`],
          ["Σ A·(x − x_C)", fmt(Math.abs(res) < 1e-6 ? 0 : res)],
        ]}
      />
      <p className="text-xs text-muted-foreground">
        <Idx>
          A tabela tem duas linhas: a placa cheia (A = 1200 cm², centroide no centro) e o círculo (A = ±π·r², centroide no centro do círculo). Com <b>furo</b> a área do círculo
          é negativa e o ponto C sai do segmento entre os dois centroides, para o lado oposto ao furo. Com <b>reforço</b> (um disco de mesma espessura soldado por cima) C fica entre
          eles. O resíduo Σ A·(x − x_C) é zero nos dois casos: é a definição de centroide.
        </Idx>
      </p>
    </div>
  );
}
