"use client";
import { useState, useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { semestreDe, type Grade } from "@/lib/grade";
import { caminho, indicesDe, jaPode, niveis, semestreInteiro } from "@/lib/grade-resumo";
import { setGrade, type GradeState } from "@/lib/grade-store";

/** Para onde cada pergunta leva: a aba e, no plano, o pedaço dele. */
export type Destino = { aba: "plano" | "indices"; alvo?: "proximo" | "falta" };

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
const semAssinatura = () => () => {};

/** O caminho já percorrido, e não o que falta: a barra enche com o que a pessoa pagou. */
function Percorrido({ g, st }: { g: Grade; st: GradeState }) {
  const c = caminho(g, st.marcas);
  return (
    <div className="space-y-1.5" data-percorrido={c.pct}>
      <p className="text-sm">
        {c.pagas === 0 ? (
          "O seu caminho no curso começa aqui."
        ) : (
          <>
            Você já fez <strong>{c.pct}%</strong> do curso: {plural(c.pagas, "matéria", "matérias")}, {c.h} h.
          </>
        )}
        {c.pagando > 0 && ` Está pagando ${c.pagando}.`}
      </p>
      <div role="progressbar" aria-label="Quanto do curso você já fez" aria-valuenow={c.pct} aria-valuemin={0} aria-valuemax={100} className="h-2.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-[var(--green)] transition-[width] duration-500" style={{ width: `${c.pct}%` }} />
      </div>
    </div>
  );
}

/** Um toque por semestre terminado: marca todas as obrigatórias dele. Tocar de novo tira. */
function Semestres({ g, st }: { g: Grade; st: GradeState }) {
  return (
    <div className="flex flex-wrap gap-2" data-semestres-inteiros>
      {niveis(g).map(([n, its]) => {
        const tudo = its.every((it) => st.marcas[it.code] === "feita");
        return (
          <button
            key={n}
            type="button"
            aria-pressed={tudo}
            data-inteiro={n}
            onClick={() => setGrade({ marcas: semestreInteiro(its, st.marcas) }, tudo ? `Tirei as marcas do ${n}º semestre.` : `${n}º semestre inteiro, marcado como pago.`)}
            className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium", tudo ? "border-[var(--green)] bg-[var(--green)] text-background" : "hover:bg-accent")}
          >
            {tudo && <Check className="size-4" aria-hidden />}
            {n}º semestre
          </button>
        );
      })}
    </div>
  );
}

/** Primeira visita: marcar o que já pagou, sem abrir aba nenhuma. */
export function PrimeiraVez({ g, st, pronto }: { g: Grade; st: GradeState; pronto: () => void }) {
  const nada = Object.keys(st.marcas).length === 0;
  return (
    <section aria-labelledby="comece" className="space-y-4 rounded-xl border bg-card/60 p-4" data-comeco="primeira">
      <div className="space-y-1">
        <h2 id="comece" className="text-lg font-semibold">
          O que você já pagou?
        </h2>
        <p className="text-sm text-muted-foreground">
          Toque nos semestres que você terminou inteiros. As matérias soltas você acerta depois. Se tiver o PDF do histórico, ele marca tudo sozinho.
        </p>
      </div>
      <Semestres g={g} st={st} />
      {!nada && <Percorrido g={g} st={st} />}
      <Button onClick={pronto} className="min-h-11 w-full sm:w-auto" data-acao="comecar">
        {nada ? "Ainda não paguei nenhuma" : "Pronto"}
      </Button>
    </section>
  );
}

/** Quem já marcou: o caminho feito e as três perguntas que trazem alguém aqui, cada uma levando à resposta. */
export function Perguntas({ g, st, ir }: { g: Grade; st: GradeState; ir: (d: Destino) => void }) {
  const atual = useSyncExternalStore(semAssinatura, () => semestreDe(new Date()), () => null);
  const c = caminho(g, st.marcas);
  const { r } = indicesDe(st, g.estrutura, atual);
  const liberadas = jaPode(g, st.marcas, st.contarCursando).length;
  const nObrig = c.obrig - c.obrigPagas;
  const falta = [nObrig > 0 && plural(nObrig, "obrigatória", "obrigatórias"), c.hOptFaltam > 0 && `${c.hOptFaltam} h de optativas`].filter(Boolean).join(" e ");
  const v = (x: number) => x.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const perguntas: { id: string; p: string; r: string; d: Destino }[] = [
    {
      id: "proximo",
      p: "O que eu pago no próximo semestre?",
      r: liberadas ? `${plural(liberadas, "obrigatória já está liberada", "obrigatórias já estão liberadas")} para você` : "veja as optativas que combinam com você",
      d: { aba: "plano", alvo: "proximo" },
    },
    { id: "falta", p: "Quanto falta para terminar?", r: falta || "só conferir as atividades complementares", d: { aba: "plano", alvo: "falta" } },
    {
      id: "indice",
      p: "Como está meu índice?",
      r: r.mc === null ? "ponha as médias, ou leia o PDF do histórico" : `MC ${v(r.mc)}${r.iea === null ? "" : `, IEA ${v(r.iea)}`}`,
      d: { aba: "indices" },
    },
  ];
  return (
    <section aria-label="Onde você está" className="space-y-4" data-comeco="perguntas">
      <Percorrido g={g} st={st} />
      <div className="grid gap-2 sm:grid-cols-3">
        {perguntas.map((q) => (
          <button key={q.id} type="button" onClick={() => ir(q.d)} data-pergunta={q.id} className="min-h-16 rounded-xl border bg-card p-3 text-left hover:bg-accent">
            <span className="block text-sm font-semibold leading-snug">{q.p}</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">{q.r}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/**
 * A primeira visita dura até a pessoa tocar em Pronto, mesmo depois da primeira marca: ela não some no meio do caminho.
 * No HTML estático é sempre a primeira visita, para o começo já estar na tela quando o JavaScript chega.
 */
export function usePrimeiraVez(st: GradeState): [boolean, () => void] {
  const leu = useSyncExternalStore(semAssinatura, () => true, () => false); // o que está salvo só existe no navegador
  const [saiu, setSaiu] = useState(false);
  const [comecouAgora, setComecouAgora] = useState<boolean | null>(null);
  const vazia = Object.keys(st.marcas).length === 0 && st.linhas.length === 0 && !st.comecou;
  if (leu && comecouAgora === null) setComecouAgora(vazia);
  return [
    !leu || (!saiu && (comecouAgora ?? vazia) && !st.comecou),
    () => {
      setSaiu(true);
      setGrade({ comecou: true });
    },
  ];
}
