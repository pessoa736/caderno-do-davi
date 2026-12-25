"use client";
import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Arrow, Btn, Readout } from "./controls";
import { fmt, sci } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { equacaoPilha, metais, nernst, pilha, quocientePilha, R, F, T0, type Metal } from "@/lib/eletroquimica";

const selectCls = "h-10 w-full rounded-lg border bg-background px-2 text-sm";
const metal = (id: string) => metais.find((m) => m.id === id)!;
const sgn = (v: number) => `${v < 0 ? "−" : "+"}${fmt(Math.abs(v), 3)} V`;

function Diagrama({ an, ct, E }: { an: Metal; ct: Metal; E: number }) {
  return (
    <svg viewBox="0 0 340 214" className="w-full" role="img" aria-label={`Pilha de ${an.metal} e ${ct.metal} com ponte salina e voltímetro`}>
      {/* fios, voltímetro e sentido dos elétrons */}
      <path d="M70 66 V36 H148 M270 66 V36 H192" fill="none" className="stroke-foreground" strokeWidth={1.5} />
      <circle cx={170} cy={36} r={22} className="fill-background stroke-foreground" strokeWidth={1.5} />
      <text x={170} y={33} textAnchor="middle" fontSize={11} className="fill-foreground font-mono font-semibold">
        {fmt(E, 3)}
      </text>
      <text x={170} y={45} textAnchor="middle" fontSize={9} className="fill-muted-foreground">
        volts
      </text>
      <Arrow x1={88} y1={26} x2={126} y2={26} className="text-chem" w={2} head={7} />
      <Arrow x1={214} y1={26} x2={252} y2={26} className="text-chem" w={2} head={7} />
      <text x={107} y={17} textAnchor="middle" fontSize={10} className="fill-foreground">
        e⁻
      </text>
      <text x={233} y={17} textAnchor="middle" fontSize={10} className="fill-foreground">
        e⁻
      </text>
      {/* béqueres */}
      <rect x={20} y={104} width={100} height={78} rx={4} className="fill-chem/15 stroke-foreground" strokeWidth={1.5} />
      <rect x={220} y={104} width={100} height={78} rx={4} className="fill-chem/15 stroke-foreground" strokeWidth={1.5} />
      {/* ponte salina */}
      <path d="M104 124 V94 Q104 86 112 86 H228 Q236 86 236 94 V124" fill="none" className="stroke-muted-foreground/50" strokeWidth={8} strokeLinejoin="round" />
      <text x={170} y={78} textAnchor="middle" fontSize={9} className="fill-muted-foreground">
        ponte salina
      </text>
      {/* eletrodos */}
      <rect x={60} y={66} width={20} height={100} rx={2} className="fill-foreground/70" />
      <rect x={260} y={66} width={20} height={100} rx={2} className="fill-foreground/70" />
      <text x={70} y={82} textAnchor="middle" fontSize={11} className="fill-background font-semibold">
        {an.metal}
      </text>
      <text x={270} y={82} textAnchor="middle" fontSize={11} className="fill-background font-semibold">
        {ct.metal}
      </text>
      <text x={40} y={150} textAnchor="middle" fontSize={11} className="fill-foreground">
        {an.ion}
      </text>
      <text x={300} y={150} textAnchor="middle" fontSize={11} className="fill-foreground">
        {ct.ion}
      </text>
      <text x={70} y={199} textAnchor="middle" fontSize={11} className="fill-foreground font-semibold">
        Ânodo (−)
      </text>
      <text x={70} y={210} textAnchor="middle" fontSize={9} className="fill-muted-foreground">
        oxidação · perde massa
      </text>
      <text x={270} y={199} textAnchor="middle" fontSize={11} className="fill-foreground font-semibold">
        Cátodo (+)
      </text>
      <text x={270} y={210} textAnchor="middle" fontSize={9} className="fill-muted-foreground">
        redução · ganha massa
      </text>
    </svg>
  );
}

function LogSlider({ label, v, set }: { label: string; v: number; set: (x: number) => void }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="shrink-0 pl-2 font-mono whitespace-nowrap">{fmt(Math.pow(10, v))} mol/L</span>
      </div>
      <Slider value={[v]} min={-3} max={1} step={0.05} onValueChange={([x]) => set(Math.round(x * 100) / 100)} className="py-1" aria-label={label} aria-valuetext={`${fmt(Math.pow(10, v))} mol/L`} />
    </div>
  );
}

export default function PilhaGalvanica() {
  const [a, setA] = useState("Zn");
  const [b, setB] = useState("Cu");
  const [palpite, setPalpite] = useState<string | null>(null);
  const [lAn, setLAn] = useState(0); // log₁₀ [íon do ânodo]
  const [lCt, setLCt] = useState(0);
  const ma = metal(a);
  const mb = metal(b);
  const mesmo = a === b;
  const an = ma.E <= mb.E ? ma : mb; // o de menor E°red oxida
  const ct = an === ma ? mb : ma;
  const p = pilha(an, ct);
  const cAn = Math.pow(10, lAn);
  const cCt = Math.pow(10, lCt);
  const Q = quocientePilha(p.nuAn, p.nuCt, cAn, cCt);
  const E = nernst(p.E0, p.n, Q);
  const mudar = (f: () => void) => {
    f();
    setPalpite(null);
  };
  const certo = palpite === an.id;
  const padrao = Math.abs(lAn) < 1e-9 && Math.abs(lCt) < 1e-9;
  const conc = (m: Metal, l: number) => (Math.abs(l) < 1e-9 ? m.ion + "(aq)" : `${m.ion}(aq, ${fmt(Math.pow(10, l))} M)`);
  const inverte = E < 0;
  const RTnF = (R * T0) / (p.n * F);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <label className="space-y-1 text-xs text-muted-foreground">
          Eletrodo 1
          <select value={a} onChange={(e) => mudar(() => setA(e.target.value))} className={selectCls} aria-label="eletrodo 1">
            {metais.map((m) => (
              <option key={m.id} value={m.id}>
                {m.metal} ({m.ion}, {sgn(m.E)})
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs text-muted-foreground">
          Eletrodo 2
          <select value={b} onChange={(e) => mudar(() => setB(e.target.value))} className={selectCls} aria-label="eletrodo 2">
            {metais.map((m) => (
              <option key={m.id} value={m.id}>
                {m.metal} ({m.ion}, {sgn(m.E)})
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-[11px] text-muted-foreground">Entre parênteses: o íon e o E°red (V) da semirreação de redução, a 25 °C e 1 mol/L.</p>

      {mesmo ? (
        <p className="rounded-lg border p-2 text-sm">Escolha dois metais diferentes: com o mesmo metal nos dois lados não há diferença de potencial.</p>
      ) : (
        <div className="space-y-2 rounded-lg border border-hl/50 bg-hl/10 p-2 text-sm">
          <p>
            <strong>Preveja:</strong> numa pilha de {ma.metal} e {mb.metal}, qual eletrodo é o <em>ânodo</em> (polo negativo, onde ocorre a oxidação)?
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {[ma, mb].map((m) => (
              <Btn key={m.id} disabled={palpite !== null} onClick={() => setPalpite(m.id)} className={cn(palpite === m.id && (m.id === an.id ? "border-ok bg-ok/20" : "border-bad bg-bad/20"))}>
                ânodo: {m.metal}
              </Btn>
            ))}
          </div>
        </div>
      )}

      {!mesmo && palpite !== null && (
        <>
          <p className={cn("rounded-lg border p-2 text-sm", certo ? "border-ok/60 bg-ok/10" : "border-bad/60 bg-bad/10")}>
            <strong>{certo ? "Acertou." : `Não: você marcou ${metal(palpite).metal}.`}</strong> O ânodo é o <strong>{an.metal}</strong>, o de <em>menor</em> E°red ({sgn(an.E)} contra {sgn(ct.E)}): é o redutor mais forte, então oxida. O cátodo é o {ct.metal}: seu íon {ct.ion} é o oxidante mais forte e reduz. E°pilha = E°cátodo − E°ânodo = {sgn(ct.E)} − ({sgn(an.E)}) = <strong>{sgn(p.E0)}</strong>.
          </p>

          <Diagrama an={an} ct={ct} E={E} />

          <div className="space-y-1 rounded-lg border p-2">
            <p className="break-words font-mono text-xs">
              {an.metal}(s) │ {conc(an, lAn)} ║ {conc(ct, lCt)} │ {ct.metal}(s)
            </p>
            <p className="break-words font-mono text-sm font-semibold">{equacaoPilha(an, ct)}</p>
            <p className="text-[11px] text-muted-foreground">
              Ânodo: {an.metal} → {an.ion} + {p.n / p.nuAn} e⁻ · Cátodo: {ct.ion} + {p.n / p.nuCt} e⁻ → {ct.metal} · {p.n} e⁻ na equação global.
            </p>
          </div>

          <div className="space-y-2 rounded-lg border p-2">
            <div className="text-xs font-semibold uppercase text-muted-foreground">Mude as concentrações (Nernst)</div>
            <LogSlider label={`[${an.ion}] no ânodo`} v={lAn} set={setLAn} />
            <LogSlider label={`[${ct.ion}] no cátodo`} v={lCt} set={setLCt} />
            <Btn
              disabled={padrao}
              onClick={() => {
                setLAn(0);
                setLCt(0);
              }}
            >
              voltar a 1 mol/L (condições padrão)
            </Btn>
          </div>

          <Readout
            items={[
              ["E°", `${fmt(p.E0, 3)} V`],
              ["E (Nernst)", `${fmt(E, 3)} V`],
              ["Q", sci(Q, 2)],
              ["n (e⁻)", String(p.n)],
              ["ΔG°", `${fmt(p.dG0 / 1000)} kJ/mol`],
              ["log K", fmt(p.logK)],
            ]}
          />
          <p className="text-xs text-muted-foreground">
            E = E° − (RT/nF) ln Q = {fmt(p.E0, 3)} − {fmt(RTnF, 3)} · ln({sci(Q, 2)}) = {fmt(E, 3)} V. {padrao ? "Em 1 mol/L, Q = 1, ln Q = 0 e E = E°." : Q > 1 ? "Q > 1: sobraram mais produtos que reagentes, então E < E°." : Q < 1 ? "Q < 1: há mais reagente que produto, então E > E°." : ""}
          </p>
          {inverte && <p className="rounded-lg border border-hl/50 bg-hl/10 p-2 text-xs">E &lt; 0: com estas concentrações a reação espontânea é a inversa, e os papéis de ânodo e cátodo trocam.</p>}
        </>
      )}
    </div>
  );
}
