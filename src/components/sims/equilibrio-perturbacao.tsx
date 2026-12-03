"use client";
import { useState } from "react";
import { Btn, Chip, Readout } from "./controls";
import { fmt } from "@/lib/compare";
import { cn } from "@/lib/utils";
import { sistemas, type SistemaEq } from "@/content/quimica/equilibrios";
import { dnGas, entra, extensaoEquilibrio, kcEmT, lnQ, sentido, type Especie } from "@/lib/equilibrio";

type Sent = "direita" | "esquerda" | "equilibrio";
const TXT: Record<Sent, string> = { direita: "→ produtos", esquerda: "← reagentes", equilibrio: "nenhum" };
const VAI: Record<Sent, string> = { direita: "vai para a direita (→ produtos)", esquerda: "vai para a esquerda (← reagentes)", equilibrio: "não se desloca (Q = K)" };

interface Est {
  n: number[]; // mol (sólido em excesso = Infinity)
  V: number;
  T: number;
  antes: number[]; // concentrações antes da perturbação: marca nas barras
  fase: "equilibrio" | "perturbado" | "respondido";
  acao: string;
  porque: string;
  palpite?: Sent;
  certo?: boolean;
  q?: number; // Q e K no instante da perturbação (revelados depois do palpite)
  k?: number;
}

const concs = (n: number[], V: number, esp: Especie[]) => n.map((x, i) => (entra(esp[i]) ? x / V : 0));

function inicio(s: SistemaEq): Est {
  const xi = extensaoEquilibrio(s.especies, s.n0, s.V0, s.Kc0);
  const n = s.especies.map((e, i) => s.n0[i] + e.nu * xi);
  return { n, V: s.V0, T: s.T0, antes: concs(n, s.V0, s.especies), fase: "equilibrio", acao: "", porque: "" };
}

function Barra({ f, v, antes, max, produto }: { f: string; v: number; antes: number; max: number; produto: boolean }) {
  const mudou = Math.abs(v - antes) > 1e-9 * Math.max(1e-12, antes);
  return (
    <div className="space-y-0.5">
      <div className="flex justify-between text-xs">
        <span className="font-medium">{f}</span>
        <span className="font-mono">{fmt(v)} mol/L</span>
      </div>
      <div className="relative h-3 overflow-hidden rounded bg-muted">
        <div className={cn("absolute inset-y-0 left-0 transition-all duration-700", produto ? "bg-stat" : "bg-chem")} style={{ width: `${Math.min(100, (v / max) * 100)}%` }} />
        {mudou && <div className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: `${Math.min(100, (antes / max) * 100)}%` }} />}
      </div>
    </div>
  );
}

function Medidor({ q, k }: { q: number; k: number }) {
  const r = Math.log10(q / k);
  const pos = 50 + 50 * Math.max(-1, Math.min(1, r / 3));
  return (
    <div className="space-y-1">
      <div className="relative h-5 rounded bg-gradient-to-r from-stat/30 via-muted to-chem/30">
        <div className="absolute inset-y-0 left-1/2 w-px bg-foreground/60" />
        <div className="absolute top-0 h-5 w-1.5 -translate-x-1/2 rounded bg-foreground transition-all duration-700" style={{ left: `${pos}%` }} />
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground">
        <span>Q ≪ K: → produtos</span>
        <span>Q = K</span>
        <span>Q ≫ K: ← reagentes</span>
      </div>
    </div>
  );
}

export default function EquilibrioPerturbacao() {
  const [k, setK] = useState(1);
  const s = sistemas[k];
  const [est, setEst] = useState<Est>(() => inicio(sistemas[1]));
  const esp = s.especies;
  const c = concs(est.n, est.V, esp);
  const K = kcEmT(esp, s.Kc0, s.T0, est.T, s.dH);
  const Q = Math.exp(lnQ(esp, c));
  const dn = dnGas(esp);
  const travado = est.fase === "perturbado";

  const perturbar = (acao: string, porque: string, mut: Partial<Est> = {}) => {
    if (travado) return;
    setEst({ ...est, ...mut, antes: concs(est.n, est.V, esp), fase: "perturbado", acao, porque, palpite: undefined, certo: undefined, q: undefined, k: undefined });
  };
  const responder = (p: Sent) => {
    const alvo = sentido(Q, K, 1e-9);
    const xi = alvo === "equilibrio" ? 0 : extensaoEquilibrio(esp, est.n, est.V, K);
    setEst({ ...est, n: est.n.map((x, i) => x + esp[i].nu * xi), fase: "respondido", palpite: p, certo: p === alvo, q: Q, k: K });
  };
  const alterar = (i: number, f: number) => est.n.map((x, j) => (j === i ? x * f : x));
  const vol = (f: number) => {
    const comprime = f < 1;
    const fator = Math.pow(1 / f, dn);
    perturbar(
      comprime ? "Você comprimiu o gás: V ÷ 2" : "Você expandiu o gás: V × 2",
      `Com V ${comprime ? "÷ 2" : "× 2"} todas as concentrações ${comprime ? "dobram" : "caem à metade"} e Q fica multiplicado por ${fmt(fator)} (2^Δn com Δn = ${dn > 0 ? "+" : ""}${dn} para os gases). K não muda.`,
      { V: est.V * f },
    );
  };
  const temp = (dT: number) => {
    const aquece = dT > 0;
    perturbar(
      aquece ? "Você aqueceu: T + 50 K" : "Você resfriou: T − 50 K",
      `Mudar T muda K (van 't Hoff). Como ΔH ${s.dH > 0 ? ">" : "<"} 0, K ${s.dH > 0 === aquece ? "aumenta" : "diminui"} quando T ${aquece ? "sobe" : "cai"}; as concentrações ainda são as de antes.`,
      { T: est.T + dT },
    );
  };

  const max = Math.max(1e-12, ...c, ...est.antes) * 1.1;
  const cmp = est.q === undefined || est.k === undefined ? "" : Math.abs(est.q - est.k) <= 1e-9 * est.k ? "=" : est.q < est.k ? "<" : ">";
  const revelado = est.fase === "respondido";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {sistemas.map((x, i) => (
          <Chip
            key={x.id}
            on={i === k}
            onClick={() => {
              setK(i);
              setEst(inicio(x));
            }}
          >
            {x.nome}
          </Chip>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{s.nota}</p>

      <div className="space-y-2">
        {esp.map((e, i) =>
          entra(e) ? <Barra key={e.f} f={`${e.f}(${e.fase})`} v={c[i]} antes={est.antes[i]} max={max} produto={e.nu > 0} /> : null,
        )}
        {esp.some((e) => !entra(e)) && <p className="text-xs text-muted-foreground">Sólidos (excesso): {esp.filter((e) => !entra(e)).map((e) => `${e.f}(s)`).join(", ")} — fora de Q e de K.</p>}
        <p className="text-[11px] text-muted-foreground">A linha preta marca a concentração antes da perturbação.</p>
      </div>

      <div className="space-y-2 rounded-lg border p-2">
        <div className="text-xs font-semibold uppercase text-muted-foreground">Perturbe o equilíbrio {travado && "(responda abaixo primeiro)"}</div>
        <div className="grid grid-cols-2 gap-1.5">
          {esp.map((e, i) =>
            entra(e) ? (
              [
                <Btn key={e.f + "+"} disabled={travado} onClick={() => perturbar(`Você adicionou ${e.f}`, `Só a concentração de ${e.f} aumentou (+50 %); K não mudou, Q mudou.`, { n: alterar(i, 1.5) })}>
                  + {e.f}
                </Btn>,
                <Btn key={e.f + "-"} disabled={travado} onClick={() => perturbar(`Você retirou ${e.f}`, `Só a concentração de ${e.f} caiu (−50 %); K não mudou, Q mudou.`, { n: alterar(i, 0.5) })}>
                  − {e.f}
                </Btn>,
              ]
            ) : (
              <Btn key={e.f} disabled={travado} onClick={() => perturbar(`Você mexeu na quantidade de ${e.f}(s)`, "Sólido puro tem atividade 1 e não entra em Q: mudar a quantidade dele (sobrando sólido) não muda Q.")}>
                ± {e.f}(s)
              </Btn>
            ),
          )}
          <Btn disabled={travado} onClick={() => vol(0.5)}>V ÷ 2</Btn>
          <Btn disabled={travado} onClick={() => vol(2)}>V × 2</Btn>
          <Btn disabled={travado} onClick={() => temp(50)}>T + 50 K</Btn>
          <Btn disabled={travado} onClick={() => temp(-50)}>T − 50 K</Btn>
          <Btn disabled={travado} onClick={() => perturbar("Você adicionou um catalisador", "O catalisador acelera os dois sentidos do mesmo jeito: não muda K, nem Q, nem a composição de equilíbrio.")}>
            catalisador
          </Btn>
          <Btn disabled={travado} onClick={() => perturbar("Você adicionou gás inerte a V constante", "A volume constante as concentrações (e as pressões parciais) dos participantes ficam iguais: Q continua igual a K.")}>
            gás inerte (V cte)
          </Btn>
        </div>
      </div>

      {travado && (
        <div className="space-y-2 rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-2 text-sm">
          <p>
            <strong>{est.acao}.</strong> Preveja o que o sistema faz para voltar ao equilíbrio:
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {(["direita", "esquerda", "equilibrio"] as Sent[]).map((p) => (
              <Btn key={p} onClick={() => responder(p)}>
                {TXT[p]}
              </Btn>
            ))}
          </div>
        </div>
      )}

      {revelado && est.q !== undefined && est.k !== undefined && (
        <div className={cn("space-y-1 rounded-lg border p-2 text-sm", est.certo ? "border-ok/60 bg-ok/10" : "border-bad/60 bg-bad/10")}>
          <p>
            <strong>{est.certo ? "Acertou." : `Não: você previu “${TXT[est.palpite!]}”.`}</strong> {est.porque}
          </p>
          <p>
            Q = {fmt(est.q)} {cmp} K = {fmt(est.k)}: a reação <strong>{VAI[sentido(est.q, est.k, 1e-9)]}</strong>. Depois de reagir, Q volta a ser igual a K.
          </p>
        </div>
      )}

      {!travado && <Medidor q={revelado && est.q !== undefined ? est.q : Q} k={revelado && est.k !== undefined ? est.k : K} />}
      <Readout
        items={[
          ["T", `${fmt(est.T)} K`],
          ["V", `${fmt(est.V)} L`],
          ["K", fmt(K)],
          ["Q", travado ? "?" : fmt(Q)],
          ["Q / K", travado ? "?" : fmt(Q / K)],
          ["Δn de gás", `${dn > 0 ? "+" : ""}${dn}`],
        ]}
      />
      <div className="flex justify-end">
        <Btn onClick={() => setEst(inicio(s))}>reiniciar</Btn>
      </div>
    </div>
  );
}
