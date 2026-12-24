"use client";
import { useMemo, useSyncExternalStore, type ReactNode } from "react";
import { Plus, X } from "lucide-react";
import { Info } from "@/components/ui/info";
import { contarPeriodos, indices, PERIODO_RE, semestreAnterior, semestreDe, type Grade, type Situacao } from "@/lib/grade";
import { setGrade, type GradeState, type LinhaSalva } from "@/lib/grade-store";

const num = (v: number, min: number, max = min) => v.toLocaleString("pt-BR", { minimumFractionDigits: min, maximumFractionDigits: max });
const fmt = (v: number | null, casas = 4) => (v === null ? "—" : num(v, casas));
const hs = (v: number) => num(v, 0, 2); // horas e somas: sem casas quando é inteiro
const leNota = (s: string) => {
  const t = s.trim().replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 && n <= 10 ? n : NaN;
};
const novoId = () => Math.random().toString(36).slice(2, 9);
const semAssinatura = () => () => {};

const SITUACOES: { v: Situacao; r: string }[] = [
  { v: "aprovado", r: "Aprovado" },
  { v: "reprovado", r: "Reprovado (média, nota ou falta)" },
  { v: "trancado", r: "Trancado" },
  { v: "cancelado", r: "Cancelado" },
];

const campo = "h-10 w-full rounded-md border border-input bg-background px-2 text-sm";

export function Indices({ g, st }: { g: Grade; st: GradeState }) {
  const linhas = st.linhas;
  const set = (ls: LinhaSalva[]) => setGrade({ linhas: ls });
  const muda = (id: string, patch: Partial<LinhaSalva>) => set(linhas.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const CHM = g.estrutura.chTotal;
  const DP = g.estrutura.prazoPadrao;
  // a data só existe no navegador: no servidor fica null e o P conta todos os períodos
  const atual = useSyncExternalStore(semAssinatura, () => semestreDe(new Date()), () => null);

  const info = useMemo(
    () =>
      linhas.map((l, i) => {
        const n = leNota(l.nota);
        const p = l.periodo?.trim() ?? "";
        const pOk = PERIODO_RE.test(p) && (!atual || p <= atual);
        const fora = pOk && p === atual && !st.contarAtual; // semestre atual sem a opção: fica fora da conta
        return { l, i, n, p, pOk, fora };
      }),
    [linhas, atual, st.contarAtual],
  );
  const lista = useMemo(() => contarPeriodos(info.filter((x) => x.pOk).map((x) => x.p), atual, st.contarAtual), [info, atual, st.contarAtual]);
  const P = st.pManual ? st.periodos : lista.length;
  const contam = info.filter((x) => !x.fora);
  const r = useMemo(
    () =>
      indices(
        info.filter((x) => !x.fora).map((x) => ({ ch: x.l.ch, nota: x.n === null || Number.isNaN(x.n) ? null : x.n, situacao: x.l.situacao })),
        P,
        CHM,
        DP,
      ),
    [info, P, CHM, DP],
  );

  const semNota = contam.filter((x) => x.l.situacao === "aprovado" && x.n === null).length;
  const notaRuim = info.filter((x) => Number.isNaN(x.n)).length;
  const semPeriodo = info.filter((x) => !x.pOk).length;
  const nFora = info.filter((x) => x.fora).length;

  const ultimoPeriodo = [...info].reverse().find((x) => x.pOk)?.p ?? (atual ? semestreAnterior(atual) : "");
  const novaLinha = () => set([...linhas, { id: novoId(), code: "", nome: "", ch: 60, nota: "", situacao: "aprovado", periodo: ultimoPeriodo }]);
  const trazer = (marca: "feita" | "cursando", periodo?: string) => {
    const ja = new Set(linhas.filter((l) => marca === "feita" || l.periodo === periodo).map((l) => l.code).filter(Boolean));
    const novas = Object.entries(st.marcas)
      .filter(([c, m]) => m === marca && !ja.has(c) && g.itens.has(c))
      .map(([c]) => ({ id: novoId(), code: c, nome: g.itens.get(c)!.name, ch: g.itens.get(c)!.ch, nota: "", situacao: "aprovado" as Situacao, ...(periodo ? { periodo } : {}) }));
    set([...linhas, ...novas]);
  };
  const temCursando = !!atual && Object.entries(st.marcas).some(([c, m]) => m === "cursando" && g.itens.has(c) && !linhas.some((l) => l.code === c && l.periodo === atual));

  return (
    <div className="space-y-6">
      <p className="flex items-center gap-1 text-sm">
        Preencha pelo PDF do histórico ou à mão, embaixo.
        <Info titulo="Como preencher os índices">
          <p>
            O PDF do histórico fica no topo da página. À mão, ponha cada matéria que você cursou <strong>depois de entrar no curso</strong>, com o
            período, a média e a situação.
          </p>
          <p>As contas seguem o Regulamento dos Cursos de Graduação da UFRN (Resolução nº 016/2023-CONSEPE).</p>
        </Info>
      </p>

      <section aria-labelledby="res-ind" className="space-y-3" data-resultado>
        <h2 id="res-ind" className="text-lg font-semibold">
          Seus índices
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
            <div key={k} className={`rounded-lg border bg-card p-3 ${k === "IEA" ? "border-primary/50" : ""} ${k === "IRA" ? "col-span-2 border-dashed sm:col-span-1" : ""}`} data-indice={k}>
              <dt className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">{k}</span> · {d}
              </dt>
              <dd className="font-mono text-xl font-semibold tabular-nums">{fmt(v)}</dd>
            </div>
          ))}
        </dl>

        <div className="space-y-2 rounded-lg border bg-card/60 p-3 text-sm" data-periodos>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-medium">Períodos cursados (P):</span>
            <span className="font-mono text-lg font-semibold tabular-nums" data-p={P}>
              {P}
            </span>
            {st.pManual ? (
              <span className="text-xs text-muted-foreground">corrigido à mão</span>
            ) : (
              <span className="flex flex-wrap gap-1" aria-label="períodos contados">
                {lista.map((p) => (
                  <span key={p} className={`rounded border px-1.5 font-mono text-xs ${p === atual ? "border-primary/60 text-primary" : "text-muted-foreground"}`}>
                    {p}
                  </span>
                ))}
                {lista.length === 0 && <span className="text-xs text-muted-foreground">nenhum período nas matérias ainda</span>}
              </span>
            )}
          </div>
          <label className="flex min-h-10 cursor-pointer items-center gap-2">
            <input id="contar-atual" type="checkbox" checked={st.contarAtual} onChange={(e) => setGrade({ contarAtual: e.target.checked })} className="size-4 accent-[var(--primary)]" />
            <span>
              Contar com o semestre atual{atual ? ` (${atual})` : ""}
            </span>
            <Info titulo="Contar com o semestre atual">
              <p>O semestre em curso entra no P, e as matérias dele entram nos índices. Sem isso, ele fica de fora, como no SIGAA antes de o período ser consolidado.</p>
            </Info>
          </label>
          {st.pManual ? (
            <div className="flex flex-wrap items-end gap-2">
              <label className="space-y-0.5">
                <span className="block text-xs text-muted-foreground">P à mão</span>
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
              </label>
              <button type="button" onClick={() => setGrade({ pManual: false })} className="min-h-10 rounded-md border px-3 hover:bg-accent" data-acao="p-auto">
                Voltar a contar sozinho ({lista.length})
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setGrade({ pManual: true, periodos: lista.length })}
              className="min-h-10 rounded-md px-1 text-left text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
              data-acao="p-manual"
            >
              Teve suspensão ou mobilidade? Esses períodos não contam: corrija o P à mão.
            </button>
          )}
        </div>

        <p className="text-xs text-muted-foreground" data-contas>
          CH aprovada: {hs(r.chAprovada)} h · CH matriculada: {hs(r.chUtilizada)} h · CH prevista para {P} {P === 1 ? "período" : "períodos"}: {hs(r.chPrevista)} h.
          {P === 0 && " Sem período contado, o FEPL e o IEA ficam vazios."}
          {semNota > 0 && ` ${semNota} aprovada(s) sem média: ficam fora da MC, mas contam no FECH e no FEPL.`}
          {notaRuim > 0 && ` ${notaRuim} média(s) inválida(s): use um número de 0 a 10.`}
          {semPeriodo > 0 && !st.pManual && ` ${semPeriodo} matéria(s) sem período válido (AAAA.1 ou AAAA.2, até o atual): entram nos índices, mas não no P.`}
          {nFora > 0 && ` ${nFora} matéria(s) do semestre atual ficam fora da conta.`}
        </p>

        <Conta r={r} P={P} CHM={CHM} DP={DP} />
        <TabelaMaterias info={info} />
      </section>

      <section aria-labelledby="mat-ind" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="mat-ind" className="mr-auto text-lg font-semibold">
            Matérias <span className="text-sm font-normal text-muted-foreground">({linhas.length}, as mais novas primeiro)</span>
          </h2>
          <button type="button" onClick={novaLinha} className="inline-flex min-h-10 items-center gap-1 rounded-md border bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90" data-acao="linha">
            <Plus className="size-4" aria-hidden />
            Matéria
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => trazer("feita")} className="min-h-10 rounded-md border px-3 text-sm hover:bg-accent" data-acao="trazer">
            Trazer as que marquei como pagas
          </button>
          {st.contarAtual && temCursando && (
            <button type="button" onClick={() => trazer("cursando", atual!)} className="min-h-10 rounded-md border px-3 text-sm hover:bg-accent" data-acao="trazer-cursando">
              Trazer as que estou pagando ({atual})
            </button>
          )}
          {linhas.length > 0 && (
            <button type="button" onClick={() => set([])} className="min-h-10 rounded-md px-3 text-sm text-muted-foreground hover:bg-accent">
              Limpar tudo
            </button>
          )}
        </div>

        <ul className="space-y-2" data-lista="indices">
          {[...info].reverse().map(({ l, i, n, p, pOk, fora }) => (
            <li
              key={l.id}
              className={`grid grid-cols-6 items-end gap-2 rounded-lg border bg-card/60 p-2 sm:grid-cols-[minmax(0,1fr)_5.5rem_4.5rem_4.5rem_11rem_2.5rem] ${fora ? "border-dashed opacity-70" : ""}`}
              data-linha={i}
              data-fora={fora || undefined}
            >
              <label className="col-span-6 min-w-0 space-y-0.5 sm:col-span-1">
                <span className="text-xs text-muted-foreground">Matéria{fora ? " · semestre atual, fora da conta" : ""}</span>
                <input
                  value={l.code ? `${l.nome} (${l.code})` : l.nome}
                  readOnly={!!l.code}
                  onChange={(e) => muda(l.id, { nome: e.target.value })}
                  placeholder="nome da matéria"
                  className={`${campo} read-only:bg-transparent`}
                />
              </label>
              <label className="col-span-2 space-y-0.5 sm:col-span-1">
                <span className="text-xs text-muted-foreground">Período</span>
                <input
                  value={l.periodo ?? ""}
                  onChange={(e) => muda(l.id, { periodo: e.target.value })}
                  placeholder={atual ?? "2025.1"}
                  inputMode="decimal"
                  aria-invalid={!!p && !pOk}
                  className={`${campo} font-mono aria-invalid:border-[var(--red)]`}
                  aria-label={`período da linha ${i + 1}`}
                />
              </label>
              <label className="col-span-2 space-y-0.5 sm:col-span-1">
                <span className="text-xs text-muted-foreground">CH (h)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={l.ch}
                  onChange={(e) => muda(l.id, { ch: Math.max(0, Math.round(e.target.valueAsNumber || 0)) })}
                  className={campo}
                  aria-label={`carga horária da linha ${i + 1}`}
                />
              </label>
              <label className="col-span-2 space-y-0.5 sm:col-span-1">
                <span className="text-xs text-muted-foreground">Média</span>
                <input
                  inputMode="decimal"
                  value={l.nota}
                  onChange={(e) => muda(l.id, { nota: e.target.value })}
                  placeholder="0 a 10"
                  aria-invalid={Number.isNaN(n)}
                  className={`${campo} aria-invalid:border-[var(--red)]`}
                  aria-label={`média da linha ${i + 1}`}
                />
              </label>
              <label className="col-span-5 space-y-0.5 sm:col-span-1">
                <span className="text-xs text-muted-foreground">Situação</span>
                <select
                  value={l.situacao}
                  onChange={(e) => muda(l.id, { situacao: e.target.value as Situacao })}
                  className={`${campo} px-1`}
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
                className="col-span-1 inline-flex h-10 items-center justify-center rounded-md border text-muted-foreground hover:bg-accent hover:text-foreground"
                aria-label={`remover linha ${i + 1}`}
                title="Remover"
              >
                <X className="size-4" aria-hidden />
              </button>
            </li>
          ))}
          {linhas.length === 0 && <li className="text-sm text-muted-foreground">Nenhuma matéria ainda. Use os botões acima ou o PDF do histórico.</li>}
        </ul>
      </section>

      <details className="rounded-lg border bg-card/60 p-3 text-sm">
        <summary className="cursor-pointer font-medium">De onde vêm as fórmulas</summary>
        <div className="mt-2 space-y-2 text-xs text-muted-foreground">
          <p>
            Resolução nº 016/2023-CONSEPE, Anexo II, que vale desde 2024.1. Aproveitadas, dispensadas e cursadas antes do início do curso não entram em
            nenhum índice; as que você está pagando também não, porque ainda não têm média (a não ser que você conte com o semestre atual e ponha a média
            que espera tirar).
          </p>
          <p>
            FECH conta no denominador as reprovações, os trancamentos e os cancelamentos. P = períodos que você já cursou (sem os de suspensão e de
            mobilidade), CHM = carga horária mínima do curso ({CHM} h) e DP = duração padrão ({DP} semestres). O regulamento antigo (171/2013) limitava os
            fatores a 0,3 e 1,1; o de 2023 não traz esses limites, então aqui eles não existem. A MCN e o IEAN dependem da média e do desvio das MC dos
            concluintes do curso, que não são públicos, e por isso ficam de fora.
          </p>
          <p data-ira-fonte>
            O IRA é o índice antigo da UFRN, definido no art. 115 e no Anexo III da Resolução nº 227/2009-CONSEPE: entram as matérias concluídas com
            aprovação ou com reprovação, por nota ou por falta, e ficam de fora as trancadas e as canceladas. A Resolução nº 171/2013 o tirou dos índices a
            partir de 2014.1 e a de 2023 também não o tem, então ele não aparece no seu histórico nem serve para a matrícula. Está aqui porque outras
            universidades que usam o SIGAA e alguns editais de estágio ainda pedem o IRA.
          </p>
        </div>
      </details>
    </div>
  );
}

type R = ReturnType<typeof indices>;

/** Cada índice com a fórmula e, embaixo, a mesma fórmula com os números da pessoa. */
function Conta({ r, P, CHM, DP }: { r: R; P: number; CHM: number; DP: number }) {
  const falta = (t: string) => <span className="text-muted-foreground">{t}</span>;
  return (
    <div className="space-y-2" data-conta>
      <h3 className="text-sm font-semibold">A conta, com os seus números</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        <Passo k="MC" formula="Σ(média × CH) ÷ Σ CH" onde="nas aprovadas com média">
          {r.mc === null ? (
            falta("nenhuma aprovada com média ainda")
          ) : (
            <>
              = {hs(r.somaMC)} ÷ {hs(r.chMC)}
              <br />= <b>{fmt(r.mc)}</b>
            </>
          )}
        </Passo>
        <Passo k="FECH" formula="CH aprovada ÷ CH matriculada" onde="matriculada inclui reprovadas, trancadas e canceladas">
          {r.fech === null ? (
            falta("nenhuma matéria ainda")
          ) : (
            <>
              = {hs(r.chAprovada)} ÷ {hs(r.chUtilizada)}
              <br />= <b>{fmt(r.fech)}</b>
            </>
          )}
          <Barra v={r.chAprovada} total={r.chUtilizada} rotulo={`${hs(r.chAprovada)} de ${hs(r.chUtilizada)} h aprovadas`} />
        </Passo>
        <Passo k="FEPL" formula="CH aprovada ÷ (P × CHM ÷ DP)" onde="quanto você aprovou perto do previsto para P períodos">
          {r.fepl === null ? (
            falta("P = 0: nenhum período contado")
          ) : (
            <>
              = {hs(r.chAprovada)} ÷ ({P} × {hs(CHM)} ÷ {DP})
              <br />= {hs(r.chAprovada)} ÷ {hs(r.chPrevista)}
              <br />= <b>{fmt(r.fepl)}</b>
            </>
          )}
          <Barra v={r.chAprovada} total={r.chPrevista} rotulo={r.fepl !== null && r.fepl > 1 ? "acima do previsto: você está adiantado" : `${hs(r.chAprovada)} de ${hs(r.chPrevista)} h previstas`} />
        </Passo>
        <Passo k="IEA" formula="MC × FECH × FEPL" onde="o índice que ordena a matrícula">
          {r.iea === null ? (
            falta("precisa de MC, FECH e FEPL")
          ) : (
            <>
              = {fmt(r.mc)} × {fmt(r.fech)} × {fmt(r.fepl)}
              <br />= <b>{fmt(r.iea)}</b>
            </>
          )}
        </Passo>
        <Passo k="IRA" formula="Σ(média × CH) ÷ Σ CH" onde="nas aprovadas e nas reprovadas com média">
          {r.ira === null ? (
            falta("nenhuma matéria concluída com média ainda")
          ) : (
            <>
              = {hs(r.somaIRA)} ÷ {hs(r.chIRA)}
              <br />= <b>{fmt(r.ira)}</b>
            </>
          )}
        </Passo>
      </div>
    </div>
  );
}

function Passo({ k, formula, onde, children }: { k: string; formula: string; onde: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 space-y-1 rounded-lg border bg-card p-3 ${k === "IRA" ? "border-dashed" : ""}`} data-conta-indice={k}>
      <p className="font-mono text-sm">
        <span className="font-semibold">{k}</span> = {formula}
      </p>
      <p className="text-xs text-muted-foreground">{onde}</p>
      <div className="font-mono text-sm tabular-nums">{children}</div>
    </div>
  );
}

function Barra({ v, total, rotulo }: { v: number; total: number; rotulo: string }) {
  if (!total) return null;
  const pct = Math.min(100, (v / total) * 100);
  return (
    <div className="pt-1">
      <div className="h-2 overflow-hidden rounded-full bg-muted" role="img" aria-label={rotulo}>
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-0.5 font-sans text-xs text-muted-foreground">{rotulo}</p>
    </div>
  );
}

type Info = { l: LinhaSalva; i: number; n: number | null; p: string; pOk: boolean; fora: boolean };

/** Matéria por matéria: a média × CH de cada uma e em quais índices ela entra. */
function TabelaMaterias({ info }: { info: Info[] }) {
  if (!info.length) return null;
  const ok = (b: boolean) => (b ? "✓" : "–");
  const linhas = [...info].reverse().map((x) => {
    const temNota = x.n !== null && !Number.isNaN(x.n);
    const valida = !x.fora && x.l.ch > 0;
    const mc = valida && x.l.situacao === "aprovado" && temNota;
    const ira = valida && (x.l.situacao === "aprovado" || x.l.situacao === "reprovado") && temNota;
    return { ...x, temNota, mc, fech: valida, ira, produto: temNota ? x.n! * x.l.ch : null };
  });
  return (
    <details className="rounded-lg border bg-card/60 p-3 text-sm" data-tabela-conta>
      <summary className="cursor-pointer font-medium">Ver matéria por matéria</summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-xs tabular-nums">
          <thead className="text-left text-muted-foreground">
            <tr className="border-b">
              <th className="py-1 pr-2 font-medium">Período</th>
              <th className="py-1 pr-2 font-medium">Matéria</th>
              <th className="py-1 pr-2 text-right font-medium">CH</th>
              <th className="py-1 pr-2 text-right font-medium">Média</th>
              <th className="py-1 pr-2 text-right font-medium">Média × CH</th>
              <th className="py-1 px-1 text-center font-medium">MC</th>
              <th className="py-1 px-1 text-center font-medium">FECH</th>
              <th className="py-1 px-1 text-center font-medium">IRA</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((x) => (
              <tr key={x.l.id} className={`border-b last:border-0 ${x.fora ? "opacity-50" : ""}`}>
                <td className="py-1 pr-2 font-mono">{x.p || "—"}</td>
                <td className="max-w-[14rem] truncate py-1 pr-2" title={x.l.nome}>
                  {x.l.nome || x.l.code || "sem nome"}
                  {x.l.situacao !== "aprovado" && <span className="text-muted-foreground"> · {x.l.situacao}</span>}
                </td>
                <td className="py-1 pr-2 text-right font-mono">{x.l.ch}</td>
                <td className="py-1 pr-2 text-right font-mono">{x.temNota ? num(x.n!, 1, 2) : "—"}</td>
                <td className="py-1 pr-2 text-right font-mono">{x.produto === null ? "—" : hs(x.produto)}</td>
                <td className="px-1 text-center">{ok(x.mc)}</td>
                <td className="px-1 text-center">{ok(x.fech)}</td>
                <td className="px-1 text-center">{ok(x.ira)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
