"use client";
import { useState } from "react";
import { Btn, Chip } from "./controls";
import { cn } from "@/lib/utils";
import { balancearSemi, balanceada, contar, fmtEq, fmtEsp, resolverRedox, type Eq } from "@/lib/redox";
import { casosRedox, type CasoRedox } from "@/content/quimica/redox-casos";

const casos = casosRedox.filter((c) => c.sim);
const reag = (c: CasoRedox) => `${fmtEsp(c.semis[0][0])} + ${fmtEsp(c.semis[1][0])}`;
const naoBalanceada = (c: CasoRedox) => `${reag(c)} → ${fmtEsp(c.semis[0][1])} + ${fmtEsp(c.semis[1][1])}`;

interface Bloco {
  titulo: string;
  nota?: string;
  linhas: { rotulo?: string; eq: Eq }[];
  final?: boolean;
}

function blocos(c: CasoRedox): { lista: Bloco[]; oxidante: string; redutor: string; eletrons: number; final: Eq } {
  const r = resolverRedox(c.semis, c.meio);
  const semis = c.semis.map(([a, b]) => balancearSemi(a, b));
  const lista: Bloco[] = semis.map((s, i) => ({
    titulo: `Semirreação ${i + 1}: ${fmtEsp(c.semis[i][0])} → ${fmtEsp(c.semis[i][1])} (${s.tipo})`,
    nota: `${s.eletrons} e⁻ ${s.tipo === "oxidação" ? "perdidos: aparecem nos produtos" : "ganhos: aparecem nos reagentes"}.`,
    linhas: s.passos.map((p) => ({ rotulo: p.titulo, eq: p.eq })),
  }));
  r.passos.slice(2).forEach((p, i, todos) => lista.push({ titulo: p.titulo, linhas: p.eqs.map((e) => ({ rotulo: e.rotulo, eq: e.eq })), final: i === todos.length - 1 }));
  return { lista, oxidante: r.oxidante, redutor: r.redutor, eletrons: r.eletrons, final: r.final };
}

function Conferencia({ eq }: { eq: Eq }) {
  const L = contar(eq.esq);
  const R = contar(eq.dir);
  const els = [...new Set([...Object.keys(L.atomos), ...Object.keys(R.atomos)])].sort();
  const b = balanceada(eq);
  const cargaTxt = (q: number) => (q === 0 ? "0" : `${q > 0 ? "+" : "−"}${Math.abs(q)}`);
  return (
    <div className="space-y-1.5 rounded-lg border p-2">
      <div className="text-xs font-semibold uppercase text-muted-foreground">Conferência: átomos e carga</div>
      <div className="flex flex-wrap gap-1.5 font-mono text-xs">
        {els.map((e) => (
          <span key={e} className="rounded border px-1.5 py-0.5">
            {e}: {L.atomos[e] ?? 0} = {R.atomos[e] ?? 0}
          </span>
        ))}
        <span className="rounded border px-1.5 py-0.5">
          carga: {cargaTxt(L.carga)} = {cargaTxt(R.carga)}
        </span>
      </div>
      <p className={cn("text-xs", b.atomos && b.carga ? "text-ok" : "text-bad")}>{b.atomos && b.carga ? "Fecha: mesmos átomos e mesma carga dos dois lados." : "Não fecha: revise os passos."}</p>
    </div>
  );
}

export default function BalanceamentoRedox() {
  const [k, setK] = useState(0);
  const [palpite, setPalpite] = useState<string | null>(null);
  const [passo, setPasso] = useState(0);
  const c = casos[k];
  const { lista, oxidante, redutor, eletrons, final } = blocos(c);
  const total = lista.length;
  const acertou = palpite === oxidante;
  const escolher = (i: number) => {
    setK(i);
    setPalpite(null);
    setPasso(0);
  };

  return (
    <div className="space-y-3">
      {(["acido", "basico"] as const).map((meio) => (
        <div key={meio} className="space-y-1">
          <div className="text-[11px] font-semibold uppercase text-muted-foreground">{meio === "acido" ? "Meio ácido" : "Meio básico"}</div>
          <div className="flex flex-wrap gap-1">
            {casos.map((x, i) =>
              x.meio === meio ? (
                <Chip key={x.id} on={i === k} onClick={() => escolher(i)}>
                  {reag(x)}
                </Chip>
              ) : null,
            )}
          </div>
        </div>
      ))}

      <div className="rounded-lg border p-2">
        <div className="text-[11px] uppercase text-muted-foreground">
          Reação não balanceada, em meio {c.meio === "acido" ? "ácido" : "básico"} ({c.fonte})
        </div>
        <p className="break-words font-mono text-sm">{naoBalanceada(c)}</p>
      </div>

      <div className="space-y-2 rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-2 text-sm">
        <p>
          <strong>Preveja:</strong> qual destas espécies é o <em>agente oxidante</em> (a que faz o outro oxidar)?
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {c.semis.map(([a]) => (
            <Btn key={a} disabled={palpite !== null} onClick={() => setPalpite(a)} className={cn(palpite === a && (a === oxidante ? "border-ok bg-ok/20" : "border-bad bg-bad/20"))}>
              {fmtEsp(a)}
            </Btn>
          ))}
        </div>
        {palpite !== null && (
          <p className={cn("rounded p-1.5 text-xs", acertou ? "bg-ok/10" : "bg-bad/10")}>
            <strong>{acertou ? "Acertou." : `Não: você marcou ${fmtEsp(palpite)}.`}</strong> O agente oxidante é <strong>{fmtEsp(oxidante)}</strong>: ele é <em>reduzido</em> (ganha e⁻, o Nox diminui). {fmtEsp(redutor)} é o agente redutor: é <em>oxidado</em> (perde e⁻, o Nox aumenta). Confira nas semirreações abaixo: o e⁻ aparece nos reagentes da redução e nos produtos da oxidação.
          </p>
        )}
      </div>

      {palpite !== null && (
        <>
          <div className="space-y-2">
            {lista.slice(0, passo).map((b, i) => (
              <div key={i} className={cn("space-y-1 rounded-lg border p-2", b.final && "border-ok/60 bg-ok/10")}>
                <div className="text-xs font-semibold">{b.titulo}</div>
                {b.nota && <p className="text-[11px] text-muted-foreground">{b.nota}</p>}
                {b.linhas.map((l, j) => (
                  <div key={j}>
                    {l.rotulo && <div className="text-[11px] text-muted-foreground">{l.rotulo}</div>}
                    <p className={cn("break-words font-mono text-xs", b.final && "text-sm font-semibold")}>{fmtEq(l.eq)}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
          {passo >= total && (
            <>
              <p className="text-xs">
                Elétrons transferidos na equação final: <strong className="font-mono">{eletrons}</strong>.
              </p>
              <Conferencia eq={final} />
            </>
          )}
          <div className="grid grid-cols-2 gap-1.5">
            <Btn disabled={passo >= total} onClick={() => setPasso(passo + 1)}>
              próximo passo ({Math.min(passo + 1, total)}/{total})
            </Btn>
            <Btn onClick={() => setPasso(0)} disabled={passo === 0}>
              recomeçar passos
            </Btn>
          </div>
        </>
      )}
    </div>
  );
}
