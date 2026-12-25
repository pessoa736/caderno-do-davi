"use client";
import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Btn, Readout, Tinta } from "./controls";
import { fmt, sci } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { F, massaFaraday, metais } from "@/lib/eletroquimica";

const selectCls = "h-10 w-full rounded-lg border bg-background px-2 text-sm";
const META = 10; // g
type Palpite = "igual" | "dobra" | "quad";
const TXT: Record<Palpite, string> = { igual: "fica igual", dobra: "dobra", quad: "quadruplica" };

export default function EletroliseFaraday() {
  const [id, setId] = useState("Cu");
  const [I, setI] = useState(20); // A
  const [tMin, setTMin] = useState(30); // min
  const [palpite, setPalpite] = useState<Palpite | null>(null);
  const [mostrar, setMostrar] = useState(false);
  const mt = metais.find((x) => x.id === id)!;
  const t = tMin * 60;
  const carga = I * t; // C
  const nEletrons = carga / F;
  const nMetal = nEletrons / mt.n;
  const m = massaFaraday(mt.M, I, t, mt.n);
  const m2 = massaFaraday(mt.M, 2 * I, t, mt.n);
  const tCerto = (META * mt.n * F) / (mt.M * I); // s
  const perto = Math.abs(m - META) <= 0.02 * META;
  const escala = META * 1.5;

  return (
    <div className="space-y-3">
      <label className="block space-y-1 text-xs text-muted-foreground">
        Metal depositado no cátodo
        <select
          value={id}
          onChange={(e) => {
            setId(e.target.value);
            setMostrar(false);
          }}
          className={selectCls}
          aria-label="metal"
        >
          {metais.map((x) => (
            <option key={x.id} value={x.id}>
              {x.metal}: {x.ion} + {x.n} e⁻ → {x.metal}
            </option>
          ))}
        </select>
      </label>

      <div className="space-y-2 rounded-lg border border-hl/50 bg-hl/10 p-2 text-sm">
        <p>
          <strong>Preveja:</strong> com {fmt(I)} A durante {fmt(tMin)} min, o cátodo recebe {fmt(m)} g de {mt.metal}. Se a corrente dobrar e o tempo for o mesmo, a massa…
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {(["igual", "dobra", "quad"] as Palpite[]).map((p) => (
            <Btn key={p} disabled={palpite !== null} onClick={() => setPalpite(p)} className={cn(palpite === p && (p === "dobra" ? "border-ok bg-ok/20" : "border-bad bg-bad/20"))}>
              {TXT[p]}
            </Btn>
          ))}
        </div>
        {palpite !== null && (
          <p className={cn("rounded p-1.5 text-xs", palpite === "dobra" ? "bg-ok/10" : "bg-bad/10")}>
            <strong>{palpite === "dobra" ? "Acertou." : `Não: você previu que ${TXT[palpite]}.`}</strong> A carga é Q = I · t, e a massa é proporcional à carga: com {fmt(2 * I)} A, m = {fmt(m2)} g, o dobro de {fmt(m)} g. Dobrar o tempo teria o mesmo efeito.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">corrente I</span>
            <span className="shrink-0 pl-2 font-mono whitespace-nowrap">{I} A</span>
          </div>
          <Slider value={[I]} min={1} max={100} step={1} onValueChange={([x]) => {
              setI(x);
              setMostrar(false);
            }} className="py-1" aria-label="corrente I" aria-valuetext={`${I} A`} />
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">tempo t</span>
            <span className="shrink-0 pl-2 font-mono whitespace-nowrap">
              {tMin} min = {fmt(t)} s
            </span>
          </div>
          <Slider value={[tMin]} min={1} max={240} step={1} onValueChange={([x]) => setTMin(x)} className="py-1" aria-label="tempo t" aria-valuetext={`${tMin} min`} />
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="font-medium">massa depositada</span>
          <span className="font-mono">
            {fmt(m)} g de {mt.metal}
          </span>
        </div>
        <div className="relative h-4 overflow-hidden rounded bg-muted">
          <div className={cn("absolute inset-y-0 left-0 transition-all duration-300", perto ? "bg-ok" : "bg-chem")} style={{ width: `${Math.min(100, (m / escala) * 100)}%` }} />
          <div className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: `${(META / escala) * 100}%` }} />
        </div>
        <p className="text-[11px] text-muted-foreground">A linha <Tinta /> marca a meta: {fmt(META)} g.</p>
      </div>

      <Readout
        items={[
          ["carga Q", `${sci(carga, 3)} C`],
          ["n(e⁻)", `${fmt(nEletrons)} mol`],
          [`n(${mt.metal})`, `${fmt(nMetal)} mol`],
          ["massa m", `${fmt(m)} g`],
          ["M", `${fmt(mt.M)} g/mol`],
          ["F", "96 500 C/mol"],
        ]}
      />
      <p className="text-[11px] text-muted-foreground">
        Q = I · t, depois n(e⁻) = Q / F, n({mt.metal}) = n(e⁻) / {mt.n} e m = n · M.
      </p>

      <div className={cn("space-y-1 rounded-lg border p-2 text-sm", perto ? "border-ok/60 bg-ok/10" : "")}>
        <p>
          <strong>Desafio:</strong> deixe I = {I} A e ajuste o tempo para depositar <strong>{fmt(META)} g</strong> de {mt.metal} (margem de 2 %).
          {perto ? " Meta atingida." : ""}
        </p>
        <Btn onClick={() => setMostrar(!mostrar)}>{mostrar ? "esconder a conta" : "mostrar a conta"}</Btn>
        {mostrar && (
          <p className="break-words font-mono text-xs">
            t = m · n · F / (M · I) = {fmt(META)} · {mt.n} · 96 500 / ({fmt(mt.M)} · {I}) = {fmt(tCerto)} s = {fmt(tCerto / 60)} min
          </p>
        )}
      </div>
    </div>
  );
}
