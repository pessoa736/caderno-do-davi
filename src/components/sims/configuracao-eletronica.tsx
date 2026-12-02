"use client";
import { useMemo, useState } from "react";
import { Knob, Readout } from "./controls";
import { cn } from "@/lib/utils";

const SYM = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba".split(" ");
// Ordem de Madelung (diagrama de Pauling) até 6s
const ORDER = ["1s", "2s", "2p", "3s", "3p", "4s", "3d", "4p", "5s", "4d", "5p", "6s"];
const CAP: Record<string, number> = { s: 2, p: 6, d: 10 };
// Exceções reais (estado fundamental medido) até Z = 56: [subnível s, subnível d, elétrons s, elétrons d]
const EXC: Record<number, [string, string, number, number]> = {
  24: ["4s", "3d", 1, 5],
  29: ["4s", "3d", 1, 10],
  41: ["5s", "4d", 1, 4],
  42: ["5s", "4d", 1, 5],
  44: ["5s", "4d", 1, 7],
  45: ["5s", "4d", 1, 8],
  46: ["5s", "4d", 0, 10],
  47: ["5s", "4d", 1, 10],
};
const NOBLE: [number, string][] = [
  [54, "Xe"],
  [36, "Kr"],
  [18, "Ar"],
  [10, "Ne"],
  [2, "He"],
];
const SHELLS = "KLMNOP";

function configOf(z: number): [string, number][] {
  let left = z;
  const out: [string, number][] = [];
  for (const sub of ORDER) {
    if (left <= 0) break;
    const k = Math.min(left, CAP[sub[1]]);
    out.push([sub, k]);
    left -= k;
  }
  const ex = EXC[z];
  if (ex) {
    const [s, d, es, ed] = ex;
    for (const e of out) {
      if (e[0] === s) e[1] = es;
      if (e[0] === d) e[1] = ed;
    }
    if (!out.find((e) => e[0] === d)) out.push([d, ed]);
  }
  return out.filter((e) => e[1] > 0);
}

const sup = (n: number) => String(n).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]);

/** Caixinhas de orbital com regra de Hund: primeiro um elétron por orbital, depois emparelha. */
function Boxes({ sub, e }: { sub: string; e: number }) {
  const n = CAP[sub[1]] / 2;
  const boxes = Array.from({ length: n }, (_, i) => (i < e ? 1 : 0) + (i + n < e ? 1 : 0));
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-6 font-mono text-xs text-muted-foreground">{sub}</span>
      <div className="flex">
        {boxes.map((b, i) => (
          <div key={i} className="-ml-px flex h-7 w-6 items-center justify-center border font-mono text-sm leading-none first:ml-0">
            {b === 0 ? "" : b === 1 ? "↑" : "↑↓"}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ConfiguracaoEletronica() {
  const [z, setZ] = useState(26);
  const data = useMemo(() => {
    const cfg = configOf(z);
    // período/bloco/grupo pela posição na tabela (robusto às exceções, ex: Pd = [Kr] 4d¹⁰)
    const maxN = z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : z <= 36 ? 4 : z <= 54 ? 5 : 6;
    const shells = Array.from({ length: maxN }, (_, i) => cfg.filter((c) => +c[0][0] === i + 1).reduce((a, c) => a + c[1], 0));
    const val = cfg.filter((c) => +c[0][0] === maxN && c[0][1] !== "d").reduce((a, c) => a + c[1], 0);
    const core = NOBLE.find(([n]) => n < z);
    const zc = core?.[0] ?? 0;
    const block = z === 2 || z - zc <= 2 ? "s" : (z >= 21 && z <= 30) || (z >= 39 && z <= 48) ? "d" : "p";
    const group = z === 2 ? 18 : block === "p" && maxN <= 3 ? z - zc + 10 : z - zc;
    let coreLeft = core?.[0] ?? 0;
    const condensed: string[] = [];
    for (const [s, e] of cfg) {
      if (coreLeft >= e && coreLeft > 0) {
        coreLeft -= e;
        continue;
      }
      condensed.push(s + sup(e));
    }
    const byShell = [...cfg].sort((a, b) => +a[0][0] - +b[0][0] || "spd".indexOf(a[0][1]) - "spd".indexOf(b[0][1]));
    return { cfg, maxN, shells, val, block, group, condensed: (core ? `[${core[1]}] ` : "") + condensed.join(" "), byShell };
  }, [z]);

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-3">
        <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-lg border-2 border-chem">
          <span className="text-[10px] text-muted-foreground">{z}</span>
          <span className="text-2xl font-bold leading-none">{SYM[z - 1]}</span>
        </div>
        <div className="flex-1">
          <Knob label="Número atômico Z" value={z} set={setZ} min={1} max={56} />
        </div>
      </div>
      {EXC[z] && (
        <p className="rounded-md bg-yellow-500/15 p-2 text-xs">
          Exceção: o Aufbau "ingênuo" previa {EXC[z][0]}² e outra ocupação de {EXC[z][1]}. Na realidade, subníveis d semi-cheios ou cheios e a pequena diferença de energia
          entre {EXC[z][0]} e {EXC[z][1]} tornam a configuração mostrada a de menor energia.
        </p>
      )}
      <div className="space-y-1 font-mono text-sm">
        <div>
          <span className="text-xs text-muted-foreground">ordem energética: </span>
          {data.cfg.map(([s, e]) => s + sup(e)).join(" ")}
        </div>
        <div>
          <span className="text-xs text-muted-foreground">por camada: </span>
          {data.byShell.map(([s, e]) => s + sup(e)).join(" ")}
        </div>
        <div>
          <span className="text-xs text-muted-foreground">condensada: </span>
          {data.condensed}
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {data.cfg.map(([s, e]) => (
          <Boxes key={s} sub={s} e={e} />
        ))}
      </div>
      <div className="flex gap-1">
        {data.shells.map((n, i) => (
          <div key={i} className={cn("flex-1 rounded-md border p-1 text-center text-xs", i === data.maxN - 1 && "border-chem bg-chem/10")}>
            <div className="font-bold">{SHELLS[i]}</div>
            <div className="font-mono">{n}</div>
          </div>
        ))}
      </div>
      <Readout
        items={[
          ["período", data.maxN],
          ["grupo", data.group],
          ["bloco", data.block],
          ["e⁻ camada de valência", data.val],
          ["elétrons", z],
          ["subníveis", data.cfg.length],
        ]}
      />
    </div>
  );
}
