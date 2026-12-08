"use client";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { planejar, type Grade, type Item, type Vaga } from "@/lib/grade";
import { marcar, setGrade, type GradeState } from "@/lib/grade-store";
import { MarcaBotoes } from "./comum";

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function Passo({ n, titulo, children }: { n: number; titulo: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-lg border bg-card/60 p-3 sm:p-4" aria-labelledby={`passo-${n}`}>
      <h2 id={`passo-${n}`} className="flex items-baseline gap-2 text-base font-semibold">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-xs text-background">{n}</span>
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function Stepper({ rotulo, valor, min, max, passo, onChange, sufixo, id }: { rotulo: string; valor: number; min: number; max: number; passo: number; onChange: (v: number) => void; sufixo: string; id: string }) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)));
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {rotulo}
      </label>
      <div className="flex items-center gap-1.5">
        <button type="button" aria-label={`menos ${rotulo}`} onClick={() => set(valor - passo)} className="size-10 rounded-md border text-lg hover:bg-accent">
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={passo}
          value={valor}
          onChange={(e) => Number.isFinite(e.target.valueAsNumber) && set(e.target.valueAsNumber)}
          className="h-10 w-20 rounded-md border border-input bg-background px-2 text-center text-sm"
        />
        <button type="button" aria-label={`mais ${rotulo}`} onClick={() => set(valor + passo)} className="size-10 rounded-md border text-lg hover:bg-accent">
          +
        </button>
        <span className="text-sm text-muted-foreground">{sufixo}</span>
      </div>
    </div>
  );
}

const motivoTexto = (v: Vaga, g: Grade) =>
  v.motivo === "obrigatoria"
    ? "obrigatória"
    : v.motivo === "quero"
      ? "optativa que você quer"
      : v.motivo === "requisito"
        ? `pré-requisito de ${g.itens.get(v.requisitoDe!)?.name ?? v.requisitoDe}`
        : "escolha qualquer optativa";

export function Plano({ g, st }: { g: Grade; st: GradeState }) {
  const [mostrar, setMostrar] = useState(false);
  const [busca, setBusca] = useState("");
  const marcas = st.marcas;
  const chMax = st.chMax || g.estrutura.chMaxPeriodo;
  const obrig = [...g.itens.values()].filter((it) => it.obrigatoria).sort((a, b) => a.nivel! - b.nivel! || a.code.localeCompare(b.code));
  const opt = [...g.itens.values()].filter((it) => !it.obrigatoria);
  const q = semAcento(busca.trim());
  const optVis = q ? opt.filter((it) => semAcento(`${it.code} ${it.name}`).includes(q)).slice(0, 25) : [];
  const marcadasOpt = opt.filter((it) => marcas[it.code]);
  const chOptPaga = marcadasOpt.filter((it) => marcas[it.code] === "feita").reduce((a, it) => a + it.ch, 0);
  const chOptQuero = marcadasOpt.filter((it) => marcas[it.code] === "quero").reduce((a, it) => a + it.ch, 0);

  const entrada = useMemo(
    () => ({
      feitas: Object.keys(marcas).filter((c) => marcas[c] === "feita"),
      quero: Object.keys(marcas).filter((c) => marcas[c] === "quero"),
      meta: st.meta,
      chMax,
    }),
    [marcas, st.meta, chMax],
  );
  const plano = useMemo(() => (mostrar ? planejar(g, entrada) : null), [mostrar, g, entrada]);

  const chipOpt = (it: Item) => (
    <li key={it.code} className="flex items-center justify-between gap-2 border-b py-1.5 last:border-b-0" data-code={it.code}>
      <span className="min-w-0 text-sm">
        {it.name} <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{it.code} · {it.ch} h</span>
      </span>
      <MarcaBotoes item={it} marca={marcas[it.code]} />
    </li>
  );

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Três passos: marque o que já pagou, escolha as optativas que pretende pagar e diga em quantos semestres quer terminar. O plano só aparece
        depois, e se refaz sozinho quando você muda uma marca.
      </p>

      <Passo n={1} titulo="Obrigatórias que você já pagou">
        <div className="flex flex-wrap gap-1.5" data-passo="feitas">
          {obrig.map((it) => {
            const on = marcas[it.code] === "feita";
            return (
              <button
                key={it.code}
                type="button"
                aria-pressed={on}
                data-code={it.code}
                onClick={() => marcar(it.code, "feita")}
                className={cn(
                  "min-h-9 rounded-md border px-2 py-1 text-left text-xs leading-tight",
                  on ? "border-[var(--green)] bg-[var(--green)] text-background" : "hover:bg-accent",
                )}
              >
                <span className="font-mono opacity-70">{it.nivel}º</span> {it.name}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground">
          {obrig.filter((it) => marcas[it.code] === "feita").length} de {obrig.length} obrigatórias marcadas.
        </p>
      </Passo>

      <Passo n={2} titulo="Optativas que você já pagou ou quer pagar">
        <p className="text-sm">
          Mínimo de optativas nesta estrutura: <strong>{g.estrutura.chOptMin} h</strong>. Pagas: {chOptPaga} h · quero: {chOptQuero} h
          {g.estrutura.chOptMin - chOptPaga - chOptQuero > 0 && (
            <>
              {" "}
              · faltam <strong>{g.estrutura.chOptMin - chOptPaga - chOptQuero} h</strong>, que o plano preenche com &quot;optativa a escolher&quot;
            </>
          )}
          .
        </p>
        {marcadasOpt.length > 0 && <ul data-lista="marcadas">{marcadasOpt.map(chipOpt)}</ul>}
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar optativa para marcar"
          aria-label="Buscar optativa para marcar"
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm sm:w-80"
        />
        {q && <ul data-lista="busca">{optVis.length ? optVis.map(chipOpt) : <li className="py-2 text-sm text-muted-foreground">Nada encontrado.</li>}</ul>}
      </Passo>

      <Passo n={3} titulo="Meta de tempo">
        <div className="flex flex-wrap gap-6">
          <Stepper id="meta" rotulo="Semestres que faltam" valor={st.meta} min={1} max={14} passo={1} onChange={(v) => setGrade({ meta: v })} sufixo="semestres" />
          <Stepper id="teto" rotulo="Teto por semestre" valor={chMax} min={60} max={g.estrutura.chMaxPeriodo} passo={30} onChange={(v) => setGrade({ chMax: v })} sufixo="horas" />
        </div>
        <p className="text-xs text-muted-foreground">
          O SIGAA deixa até {g.estrutura.chMaxPeriodo} h por semestre nesta estrutura. Prazo padrão do curso: {g.estrutura.prazoPadrao} semestres; máximo:{" "}
          {g.estrutura.prazoMax}.
        </p>
        <button type="button" onClick={() => setMostrar(true)} className="min-h-11 rounded-md bg-foreground px-4 text-sm font-semibold text-background" data-acao="montar">
          {mostrar ? "Plano montado (atualiza sozinho)" : "Montar plano"}
        </button>
      </Passo>

      {plano && (
        <section aria-labelledby="resultado" className="space-y-4" data-plano>
          <h2 id="resultado" className="text-lg font-semibold">
            Seu plano
          </h2>
          <div
            className={cn("rounded-lg border-2 p-3 text-sm", plano.metaPossivel ? "border-[var(--green)]" : "border-[var(--red)]")}
            data-veredito={plano.metaPossivel ? "possivel" : "impossivel"}
          >
            {plano.semestres.length === 0 ? (
              <p>Pelas marcas, não falta nenhuma matéria. Falta conferir as {g.estrutura.chCompl} h de atividades complementares.</p>
            ) : plano.metaPossivel ? (
              <p>
                Dá para terminar em <strong>{plano.semestres.length} semestres</strong>, dentro da meta de {st.meta}. São {plano.chFalta} h, em média{" "}
                {Math.round(plano.chFalta / plano.semestres.length)} h por semestre. O mínimo possível com teto de {chMax} h seria {plano.minimo}.
              </p>
            ) : (
              <p>
                Em {st.meta} {st.meta === 1 ? "semestre" : "semestres"} não dá. O mínimo é <strong>{plano.minimo} semestres</strong>
                {plano.cadeiaCritica.length >= plano.minimo ? (
                  <>
                    , porque esta cadeia de pré-requisitos precisa de um semestre por matéria:{" "}
                    {plano.cadeiaCritica.map((c) => g.itens.get(c)?.name ?? c).join(" → ")}.
                  </>
                ) : (
                  <>
                    , porque faltam {plano.chFalta} h e o teto é de {chMax} h por semestre.
                  </>
                )}{" "}
                Abaixo, o plano mais curto.
              </p>
            )}
          </div>

          {plano.semRequisito.length > 0 && (
            <div className="rounded-lg border p-3 text-sm">
              <p className="font-medium">Ficaram fora do plano, porque dependem de matéria que não está nesta estrutura:</p>
              <ul className="list-disc pl-5">
                {plano.semRequisito.map((s) => (
                  <li key={s.code}>
                    {g.itens.get(s.code)?.name} ({s.code}): precisa de {s.falta}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {plano.avisos.map((a) => (
            <p key={a} className="text-sm text-[var(--red)]">
              {a}
            </p>
          ))}

          <ol className="grid gap-3 lg:grid-cols-2">
            {plano.semestres.map((s, i) => {
              const ch = s.reduce((a, v) => a + v.ch, 0);
              return (
                <li key={i} className="rounded-lg border bg-card p-3" data-semestre={i + 1}>
                  <h3 className="flex items-baseline justify-between gap-2 font-semibold">
                    <span>Semestre {i + 1}</span>
                    <span className="text-sm font-normal text-muted-foreground" data-resumo>
                      {s.length} {s.length === 1 ? "matéria" : "matérias"} · {ch} h
                    </span>
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    {s.map((v) => (
                      <li key={v.code} className="text-sm leading-snug" data-code={v.code}>
                        <span className={cn(v.motivo === "livre" && "italic")}>{v.name}</span>{" "}
                        <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">
                          {v.motivo === "livre" ? "" : `${v.code} · `}
                          {v.ch} h
                        </span>
                        <span className="block text-xs text-muted-foreground">{motivoTexto(v, g)}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
          <p className="text-xs text-muted-foreground">
            O plano respeita pré-requisito (semestre anterior) e correquisito (mesmo semestre ou antes), põe primeiro a cadeia mais longa para não
            atrasar o fim e reparte o resto por igual. Não sabe quais turmas vão ser abertas nem o horário delas: confira a oferta no SIGAA antes da
            matrícula. As {g.estrutura.chCompl} h de atividades complementares não entram no plano.
          </p>
        </section>
      )}
    </div>
  );
}
