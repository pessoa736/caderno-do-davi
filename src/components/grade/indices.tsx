"use client";
import { useMemo } from "react";
import { indices, type Grade, type Situacao } from "@/lib/grade";
import { setGrade, type GradeState, type LinhaSalva } from "@/lib/grade-store";

const fmt = (v: number | null, casas = 4) => (v === null ? "—" : v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }));
const leNota = (s: string) => {
  const t = s.trim().replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 && n <= 10 ? n : NaN;
};
const novoId = () => Math.random().toString(36).slice(2, 9);

const SITUACOES: { v: Situacao; r: string }[] = [
  { v: "aprovado", r: "Aprovado" },
  { v: "reprovado", r: "Reprovado (média, nota ou falta)" },
  { v: "trancado", r: "Trancado" },
  { v: "cancelado", r: "Cancelado" },
];

export function Indices({ g, st }: { g: Grade; st: GradeState }) {
  const linhas = st.linhas;
  const set = (ls: LinhaSalva[]) => setGrade({ linhas: ls });
  const muda = (id: string, patch: Partial<LinhaSalva>) => set(linhas.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const CHM = g.estrutura.chTotal;
  const DP = g.estrutura.prazoPadrao;

  const r = useMemo(
    () =>
      indices(
        linhas.map((l) => {
          const n = leNota(l.nota);
          return { ch: l.ch, nota: n === null || Number.isNaN(n) ? null : n, situacao: l.situacao };
        }),
        st.periodos,
        CHM,
        DP,
      ),
    [linhas, st.periodos, CHM, DP],
  );
  const semNota = linhas.filter((l) => l.situacao === "aprovado" && leNota(l.nota) === null).length;
  const notaRuim = linhas.filter((l) => Number.isNaN(leNota(l.nota))).length;

  const trazerPagas = () => {
    const ja = new Set(linhas.map((l) => l.code).filter(Boolean));
    const novas = Object.entries(st.marcas)
      .filter(([c, m]) => m === "feita" && !ja.has(c) && g.itens.has(c))
      .map(([c]) => ({ id: novoId(), code: c, nome: g.itens.get(c)!.name, ch: g.itens.get(c)!.ch, nota: "", situacao: "aprovado" as Situacao }));
    set([...linhas, ...novas]);
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2 text-sm">
        <p>
          Os índices da UFRN pelo Regulamento dos Cursos de Graduação (Resolução nº 016/2023-CONSEPE, Anexo II), que vale desde 2024.1. Ponha cada
          matéria que você cursou <strong>depois de entrar no curso</strong>, com a média final e a situação, ou preencha tudo de uma vez pelo{" "}
          <strong>PDF do histórico</strong> (no topo da página). Aproveitadas, dispensadas e cursadas antes do início do curso não entram em nenhum
          índice; as que você está pagando também não, porque ainda não têm média.
        </p>
        <ul className="space-y-1 rounded-lg border bg-card/60 p-3 font-mono text-xs">
          <li>MC = Σ(nota × CH) ÷ Σ CH, só nas aprovadas</li>
          <li>FECH = CH aprovada ÷ CH em que você se matriculou</li>
          <li>FEPL = CH aprovada ÷ (P × CHM ÷ DP)</li>
          <li>IEA = MC × FECH × FEPL</li>
          <li>IRA = Σ(nota × CH) ÷ Σ CH, nas aprovadas e nas reprovadas</li>
        </ul>
        <p className="text-xs text-muted-foreground">
          FECH conta no denominador as reprovações, os trancamentos e os cancelamentos. P = períodos que você já cursou (sem os de suspensão e de
          mobilidade), CHM = carga horária mínima do curso ({CHM} h) e DP = duração padrão ({DP} semestres). O regulamento antigo (171/2013)
          limitava os fatores a 0,3 e 1,1; o de 2023 não traz esses limites, então aqui eles não existem. A MCN e o IEAN dependem da média e do
          desvio das MC dos concluintes do curso, que não são públicos, e por isso ficam de fora.
        </p>
        <p className="text-xs text-muted-foreground" data-ira-fonte>
          O IRA é o índice antigo da UFRN, definido no art. 115 e no Anexo III da Resolução nº 227/2009-CONSEPE: entram as matérias concluídas com
          aprovação ou com reprovação, por nota ou por falta, e ficam de fora as trancadas e as canceladas. A Resolução nº 171/2013 o tirou dos
          índices a partir de 2014.1 e a de 2023 também não o tem, então ele não aparece no seu histórico nem serve para a matrícula. Está aqui
          porque outras universidades que usam o SIGAA e alguns editais de estágio ainda pedem o IRA.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <label htmlFor="periodos" className="block text-sm font-medium">
            Períodos cursados (P)
          </label>
          <input
            id="periodos"
            type="number"
            inputMode="numeric"
            min={0}
            max={20}
            value={st.periodos}
            onChange={(e) => setGrade({ periodos: Math.max(0, Math.min(20, Math.round(e.target.valueAsNumber || 0))) })}
            className="h-10 w-24 rounded-md border border-input bg-background px-2 text-sm"
          />
        </div>
        <button type="button" onClick={trazerPagas} className="min-h-10 rounded-md border px-3 text-sm hover:bg-accent" data-acao="trazer">
          Trazer as que marquei como pagas
        </button>
        <button
          type="button"
          onClick={() => set([...linhas, { id: novoId(), code: "", nome: "", ch: 60, nota: "", situacao: "aprovado" }])}
          className="min-h-10 rounded-md border px-3 text-sm hover:bg-accent"
          data-acao="linha"
        >
          + Matéria
        </button>
        {linhas.length > 0 && (
          <button type="button" onClick={() => set([])} className="min-h-10 rounded-md px-3 text-sm text-muted-foreground hover:bg-accent">
            Limpar tudo
          </button>
        )}
      </div>

      <ul className="space-y-2" data-lista="indices">
        {linhas.map((l, i) => {
          const nRuim = Number.isNaN(leNota(l.nota));
          return (
            <li key={l.id} className="grid grid-cols-[4.5rem_4.5rem_1fr] items-end gap-2 rounded-lg border bg-card/60 p-2 sm:grid-cols-[1fr_5rem_5rem_14rem_auto]" data-linha={i}>
              <label className="col-span-3 space-y-0.5 sm:col-span-1">
                <span className="text-xs text-muted-foreground">Matéria{l.periodo ? ` · ${l.periodo}` : ""}</span>
                <input
                  value={l.code ? `${l.nome} (${l.code})` : l.nome}
                  readOnly={!!l.code}
                  onChange={(e) => muda(l.id, { nome: e.target.value })}
                  placeholder="nome da matéria"
                  className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm read-only:bg-transparent"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-xs text-muted-foreground">CH (h)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={l.ch}
                  onChange={(e) => muda(l.id, { ch: Math.max(0, Math.round(e.target.valueAsNumber || 0)) })}
                  className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm"
                  aria-label={`carga horária da linha ${i + 1}`}
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-xs text-muted-foreground">Média</span>
                <input
                  inputMode="decimal"
                  value={l.nota}
                  onChange={(e) => muda(l.id, { nota: e.target.value })}
                  placeholder="0 a 10"
                  aria-invalid={nRuim}
                  className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm aria-invalid:border-[var(--red)]"
                  aria-label={`média da linha ${i + 1}`}
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-xs text-muted-foreground">Situação</span>
                <select
                  value={l.situacao}
                  onChange={(e) => muda(l.id, { situacao: e.target.value as Situacao })}
                  className="h-10 w-full rounded-md border border-input bg-background px-1 text-sm"
                  aria-label={`situação da linha ${i + 1}`}
                >
                  {SITUACOES.map((s) => (
                    <option key={s.v} value={s.v}>
                      {s.r}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() => set(linhas.filter((x) => x.id !== l.id))}
                className="col-span-3 h-10 rounded-md border px-3 text-sm text-muted-foreground hover:bg-accent sm:col-span-1"
                aria-label={`remover linha ${i + 1}`}
              >
                Remover
              </button>
            </li>
          );
        })}
        {linhas.length === 0 && <li className="text-sm text-muted-foreground">Nenhuma matéria ainda. Use os botões acima.</li>}
      </ul>

      <section aria-labelledby="res-ind" className="space-y-2">
        <h2 id="res-ind" className="text-lg font-semibold">
          Resultado
        </h2>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-5" data-indices>
          {(
            [
              ["MC", r.mc, "média de conclusão"],
              ["FECH", r.fech, "eficiência em carga horária"],
              ["FEPL", r.fepl, "eficiência em períodos letivos"],
              ["IEA", r.iea, "índice de eficiência acadêmica"],
              ["IRA", r.ira, "rendimento acadêmico, índice antigo"],
            ] as const
          ).map(([k, v, d]) => (
            <div key={k} className={`rounded-lg border bg-card p-3 ${k === "IRA" ? "col-span-2 border-dashed sm:col-span-1" : ""}`} data-indice={k}>
              <dt className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">{k}</span> · {d}
              </dt>
              <dd className="font-mono text-xl font-semibold tabular-nums">{fmt(v)}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-muted-foreground" data-contas>
          CH aprovada: {r.chAprovada} h · CH matriculada: {r.chUtilizada} h · CH prevista para {st.periodos} {st.periodos === 1 ? "período" : "períodos"}:{" "}
          {fmt(r.chPrevista, 0)} h.
          {st.periodos === 0 && " Ponha os períodos cursados para calcular o FEPL e o IEA."}
          {semNota > 0 && ` ${semNota} aprovada(s) sem média: ficam fora da MC, mas contam no FECH e no FEPL.`}
          {notaRuim > 0 && ` ${notaRuim} média(s) inválida(s): use um número de 0 a 10.`}
        </p>
      </section>
    </div>
  );
}
