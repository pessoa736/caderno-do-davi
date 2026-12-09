"use client";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { entradasDosPerfis, planejar, satisfaz, PERFIS, type ContextoSugestao, type EntradaPlano, type Grade, type Item, type PerfilRitmo, type Plano as PlanoT, type Vaga } from "@/lib/grade";
import { marcar, setGrade, type GradeState, type Marca } from "@/lib/grade-store";
import { estruturas } from "@/content/grade/dados";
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

/**
 * Optativa que o site pôs numa vaga, com os motivos. "Quero esta" fixa a sugestão como Quero; "Trocar" mostra as
 * próximas melhores para a mesma vaga e uma busca, e a escolhida vira Quero no lugar.
 */
function Sugerida({ v, g, marcas }: { v: Vaga; g: Grade; marcas: Record<string, Marca> }) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const q = semAcento(busca.trim());
  const achadas = q ? [...g.itens.values()].filter((it) => !it.obrigatoria && !it.code.includes(".") && !marcas[it.code] && semAcento(`${it.code} ${it.name}`).includes(q)).slice(0, 8) : [];
  const linha = (code: string, porque?: string[]) => {
    const it = g.itens.get(code)!;
    return (
      <li key={code} className="flex items-center justify-between gap-2 border-b py-1.5 last:border-b-0">
        <span className="min-w-0 text-sm">
          {it.name} <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{it.code} · {it.ch} h</span>
          {porque && porque.length > 0 && <span className="block text-xs text-muted-foreground">{porque.join("; ")}</span>}
        </span>
        <button
          type="button"
          onClick={() => {
            marcar(code, "quero");
            setAberto(false);
          }}
          className="min-h-9 shrink-0 rounded-md border border-[var(--hl)] px-2.5 text-xs font-medium hover:bg-accent"
          data-trocar-code={code}
        >
          Quero
        </button>
      </li>
    );
  };
  return (
    <li className="text-sm leading-snug" data-code={v.code} data-sugerida>
      <div className="flex items-start justify-between gap-2">
        <span className="min-w-0">
          <span>{v.name}</span> <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{v.code} · {v.ch} h</span>
          <span className="block text-xs text-muted-foreground" data-porque>
            <span className="font-medium text-[var(--hl)]">sugerida</span>
            {v.porque && v.porque.length ? `: ${v.porque.join("; ")}` : ": cabe nesta vaga, mas nada do que você marcou aponta para outra"}
          </span>
        </span>
        <span className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={() => marcar(v.code, "quero")}
            className="min-h-9 rounded-md border px-2 text-xs font-medium hover:bg-accent"
            data-acao="fixar-sugerida"
            aria-label={`Quero ${v.name}`}
          >
            Quero
          </button>
          <button
            type="button"
            aria-expanded={aberto}
            onClick={() => setAberto((x) => !x)}
            className="min-h-9 rounded-md border px-2 text-xs font-medium hover:bg-accent"
            data-acao="trocar-sugerida"
          >
            {aberto ? "Fechar" : "Trocar"}
          </button>
        </span>
      </div>
      {aberto && (
        <div className="mt-2 space-y-2 rounded-md border bg-background p-2" data-trocar>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar outra optativa por nome ou código"
            aria-label="Buscar outra optativa para esta vaga"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
          <p className="text-xs text-muted-foreground">{q ? "Resultados da busca:" : "As próximas melhores para esta vaga, que você já pode cursar aqui:"}</p>
          <ul>
            {q ? achadas.map((it) => linha(it.code)) : (v.alternativas ?? []).map((a) => linha(a.code, a.porque))}
            {(q ? achadas.length : (v.alternativas ?? []).length) === 0 && <li className="py-2 text-sm text-muted-foreground">Nada encontrado.</li>}
          </ul>
        </div>
      )}
    </li>
  );
}

/**
 * Vaga de optativa no plano: as horas de optativa que faltam e que nenhuma optativa marcada cobre. "Escolher" abre
 * uma busca ali mesmo; a optativa escolhida vira "Quero" e o plano se refaz com ela no lugar da vaga.
 */
function VagaOptativa({ v, g, marcas, feitas }: { v: Vaga; g: Grade; marcas: Record<string, Marca>; feitas: Set<string> }) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const q = semAcento(busca.trim());
  const livres = [...g.itens.values()].filter((it) => !it.obrigatoria && !marcas[it.code]);
  const lista = q
    ? livres.filter((it) => semAcento(`${it.code} ${it.name}`).includes(q)).slice(0, 8)
    : livres
        .filter((it) => satisfaz(it.pre, (c) => feitas.has(c)))
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
        .slice(0, 8);
  return (
    <li className="text-sm leading-snug" data-code={v.code} data-vaga>
      <div className="flex items-start justify-between gap-2">
        <span className="min-w-0">
          <span className="italic">{v.name}</span> <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{v.ch} h</span>
          <span className="block text-xs text-muted-foreground">nenhuma optativa cabe aqui sozinha: toque em Escolher para pôr uma no lugar</span>
        </span>
        <button
          type="button"
          aria-expanded={aberto}
          onClick={() => setAberto((x) => !x)}
          className="min-h-9 shrink-0 rounded-md border px-2.5 text-xs font-medium hover:bg-accent"
          data-acao="escolher-vaga"
        >
          {aberto ? "Fechar" : "Escolher"}
        </button>
      </div>
      {aberto && (
        <div className="mt-2 space-y-2 rounded-md border bg-background p-2" data-escolher>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar optativa por nome ou código"
            aria-label="Buscar optativa para esta vaga"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          />
          <p className="text-xs text-muted-foreground">{q ? "Resultados da busca:" : "Optativas sem pré-requisito pendente para você:"}</p>
          <ul>
            {lista.map((it) => (
              <li key={it.code} className="flex items-center justify-between gap-2 border-b py-1.5 last:border-b-0">
                <span className="min-w-0 text-sm">
                  {it.name} <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{it.code} · {it.ch} h</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    marcar(it.code, "quero");
                    setAberto(false);
                  }}
                  className="min-h-9 shrink-0 rounded-md border border-[var(--hl)] px-2.5 text-xs font-medium hover:bg-accent"
                  data-escolher-code={it.code}
                >
                  Quero
                </button>
              </li>
            ))}
            {lista.length === 0 && <li className="py-2 text-sm text-muted-foreground">Nada encontrado.</li>}
          </ul>
        </div>
      )}
    </li>
  );
}

export function Plano({ g, st }: { g: Grade; st: GradeState }) {
  const [mostrar, setMostrar] = useState(false);
  const [busca, setBusca] = useState("");
  const marcas = st.marcas;
  const chMax = st.chMax || g.estrutura.chMaxPeriodo;
  const perfil = PERFIS.find((p) => p.id === st.perfil) ?? PERFIS.find((p) => p.id === "personalizado")!;
  const obrig = [...g.itens.values()].filter((it) => it.obrigatoria).sort((a, b) => a.nivel! - b.nivel! || a.code.localeCompare(b.code));
  const opt = [...g.itens.values()].filter((it) => !it.obrigatoria);
  const q = semAcento(busca.trim());
  const optVis = q ? opt.filter((it) => semAcento(`${it.code} ${it.name}`).includes(q)).slice(0, 25) : [];
  const marcadasOpt = opt.filter((it) => marcas[it.code]);
  const chDe = (m: string) => marcadasOpt.filter((it) => marcas[it.code] === m).reduce((a, it) => a + it.ch, 0);
  const chOptPaga = chDe("feita");
  const chOptPagando = chDe("cursando");
  const chOptQuero = chDe("quero");
  const chOptConta = chOptPaga + chOptPagando + chOptQuero;
  const contar = st.contarCursando;

  // "Pagando" conta como pago a partir do próximo semestre (o plano começa nele); sem contar, a matéria volta ao
  // plano: obrigatória entra de qualquer jeito, optativa entra como "quero".
  const base = useMemo(() => {
    const de = (m: string) => Object.keys(marcas).filter((c) => marcas[c] === m);
    return { feitas: [...de("feita"), ...(contar ? de("cursando") : [])], quero: [...de("quero"), ...(contar ? [] : de("cursando"))] };
  }, [marcas, contar]);
  // o que o site sabe de você para sugerir optativas: as médias das linhas dos índices e as obrigatórias da outra estrutura
  const ctx: ContextoSugestao = useMemo(() => {
    const notas: Record<string, number> = {};
    const nomes: Record<string, string> = {};
    for (const l of st.linhas) {
      if (!l.code || l.situacao !== "aprovado") continue;
      const n = Number(l.nota.replace(",", "."));
      if (l.nota.trim() && Number.isFinite(n)) notas[l.code] = n;
      nomes[l.code] = l.nome;
    }
    const outras = Object.values(estruturas)
      .filter((e) => e.id !== g.estrutura.id)
      .map((e) => ({ nome: e.id === "generalista" ? "estrutura generalista" : e.nome.charAt(0).toLowerCase() + e.nome.slice(1), obrigatorias: e.obrigatorias.map((o) => o.code) }));
    return { notas, outras, nomes };
  }, [st.linhas, g]);
  // os perfis dependem uns dos outros, porque cada um tenta terminar depois do mais pesado, então saem todos juntos
  const porPerfil = useMemo(() => {
    if (!mostrar) return null;
    const ents = entradasDosPerfis(g, { ...base, sugerir: ctx });
    return Object.fromEntries(Object.entries(ents).map(([id, e]) => [id, { e, p: planejar(g, e) }])) as Record<PerfilRitmo, { e: EntradaPlano; p: PlanoT }>;
  }, [mostrar, g, base, ctx]);
  const entrada: EntradaPlano | null = useMemo(() => {
    if (!mostrar) return null;
    return perfil.id === "personalizado" ? { ...base, meta: st.meta, chMax, sugerir: ctx } : porPerfil![perfil.id].e;
  }, [mostrar, perfil.id, base, st.meta, chMax, ctx, porPerfil]);
  const plano = useMemo(() => (entrada ? (perfil.id !== "personalizado" && porPerfil ? porPerfil[perfil.id].p : planejar(g, entrada)) : null), [g, entrada, perfil.id, porPerfil]);
  // perfil que deu exatamente o mesmo plano que o mais pesado anterior: a página diz por quê
  const assinatura = (pl: PlanoT) => pl.semestres.map((s) => s.map((v) => v.code).sort().join("+")).join("|");
  const ritmos = PERFIS.filter((p) => p.id !== "personalizado");
  const empate = (() => {
    if (!porPerfil || perfil.id === "personalizado") return null;
    const i = ritmos.findIndex((p) => p.id === perfil.id);
    const igual = ritmos.find((q, j) => j !== i && assinatura(porPerfil[q.id as PerfilRitmo].p) === assinatura(porPerfil[perfil.id as PerfilRitmo].p));
    if (!igual) return null;
    const j = ritmos.indexOf(igual);
    const leve = j < i ? perfil : igual; // o mais leve dos dois é o que não conseguiu ir um semestre além
    const N = porPerfil[perfil.id as PerfilRitmo].p.nFalta;
    const S = porPerfil[perfil.id as PerfilRitmo].p.semestres.length;
    return { igual, texto: leve.min ? `com ${N} matérias, terminar em ${S + 1} semestres deixaria a média abaixo de ${leve.min} por semestre, o mínimo do ${leve.nome}` : `com ${N} matérias, não sobra o que repartir de outro jeito` };
  })();
  const feitasSet = useMemo(() => new Set(base.feitas), [base.feitas]);

  // em que período do curso a pessoa termina: os fechados (P), mais o atual se está pagando algo, mais o plano
  const atual = Object.values(marcas).includes("cursando") ? 1 : 0;
  const fim = plano ? st.periodos + atual + plano.semestres.length : 0;
  const { prazoPadrao, prazoMax } = g.estrutura;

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
        Três passos: marque o que já pagou e o que está pagando, escolha as optativas que pretende pagar e o ritmo. O plano só aparece depois, e se
        refaz sozinho quando você muda uma marca. O semestre 1 do plano é o próximo.
      </p>

      <Passo n={1} titulo="Obrigatórias que você já pagou ou está pagando">
        <p className="text-xs text-muted-foreground">
          Toque para marcar como paga. As que você está pagando (marque em Matérias ou pelo PDF do histórico) aparecem em azul; tocar nelas
          também as marca como pagas.
        </p>
        <div className="flex flex-wrap gap-1.5" data-passo="feitas">
          {obrig.map((it) => {
            const m = marcas[it.code];
            const on = m === "feita";
            return (
              <button
                key={it.code}
                type="button"
                aria-pressed={on}
                data-code={it.code}
                data-marca-atual={m}
                onClick={() => marcar(it.code, "feita")}
                className={cn(
                  "min-h-9 rounded-md border px-2 py-1 text-left text-xs leading-tight",
                  on
                    ? "border-[var(--green)] bg-[var(--green)] text-background"
                    : m === "cursando"
                      ? "border-[var(--cursando)] bg-[var(--cursando)]/15"
                      : "hover:bg-accent",
                )}
              >
                <span className="font-mono opacity-70">{it.nivel}º</span> {it.name}
                {m === "cursando" && <span className="font-medium text-[var(--cursando)]"> · pagando</span>}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground" data-contagem-obrig>
          {obrig.filter((it) => marcas[it.code] === "feita").length} de {obrig.length} obrigatórias pagas
          {obrig.some((it) => marcas[it.code] === "cursando") && `, ${obrig.filter((it) => marcas[it.code] === "cursando").length} pagando`}.
        </p>
        <label className="flex min-h-10 items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={contar}
            onChange={(e) => setGrade({ contarCursando: e.target.checked })}
            className="mt-0.5 size-4 shrink-0"
            data-acao="contar-cursando"
          />
          <span>
            Contar o que estou pagando como pago a partir do próximo semestre
            <span className="block text-xs text-muted-foreground">
              Desmarque para planejar como se fosse reprovar: a matéria volta ao plano (optativa entra como &quot;quero&quot;).
            </span>
          </span>
        </label>
      </Passo>

      <Passo n={2} titulo="Optativas que você já pagou, está pagando ou quer pagar">
        <p className="text-sm">
          Mínimo de optativas nesta estrutura: <strong>{g.estrutura.chOptMin} h</strong>. Pagas: {chOptPaga} h · pagando: {chOptPagando} h · quero:{" "}
          {chOptQuero} h
          {g.estrutura.chOptMin - chOptConta > 0 && (
            <>
              {" "}
              · faltam <strong>{g.estrutura.chOptMin - chOptConta} h</strong>, que o plano preenche sozinho com as optativas que mais combinam
              com você; dá para trocar qualquer uma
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

      <Passo n={3} titulo="Ritmo">
        <div role="radiogroup" aria-label="Ritmo do plano" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {PERFIS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={perfil.id === p.id}
              data-perfil={p.id}
              onClick={() => setGrade({ perfil: p.id })}
              className={cn(
                "min-h-14 rounded-md border px-3 py-2 text-left leading-tight",
                perfil.id === p.id ? "border-foreground bg-foreground text-background" : "hover:bg-accent",
              )}
            >
              <span className="block text-sm font-semibold">{p.nome}</span>
              <span className={cn("block text-xs", perfil.id === p.id ? "opacity-80" : "text-muted-foreground")}>
                {p.id === "impossivel" ? `até ${g.estrutura.chMaxPeriodo} h por semestre, o teto do SIGAA` : p.faixa}
              </span>
              {porPerfil && p.id !== "personalizado" && (
                <span className={cn("mt-0.5 block text-xs font-medium", perfil.id === p.id ? "" : "text-foreground")} data-perfil-semestres>
                  {porPerfil[p.id as PerfilRitmo].p.semestres.length} {porPerfil[p.id as PerfilRitmo].p.semestres.length === 1 ? "semestre" : "semestres"}
                </span>
              )}
            </button>
          ))}
        </div>
        {perfil.id === "personalizado" ? (
          <div className="flex flex-wrap gap-6">
            <Stepper id="meta" rotulo="Semestres que faltam" valor={st.meta} min={1} max={14} passo={1} onChange={(v) => setGrade({ meta: v })} sufixo="semestres" />
            <Stepper id="teto" rotulo="Teto por semestre" valor={chMax} min={60} max={g.estrutura.chMaxPeriodo} passo={30} onChange={(v) => setGrade({ chMax: v })} sufixo="horas" />
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            O Humanamente impossível enche cada semestre até o teto de horas, na ordem. Os outros usam o máximo da faixa como teto, repartem as
            matérias por igual e terminam pelo menos um semestre depois do ritmo anterior, quando a média ainda cabe na faixa. Optativa conta como
            uma matéria.
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          O SIGAA deixa até {g.estrutura.chMaxPeriodo} h por semestre nesta estrutura. Prazo padrão do curso: {prazoPadrao} semestres; máximo: {prazoMax}.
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
            className={cn("space-y-2 rounded-lg border-2 p-3 text-sm", plano.metaPossivel ? "border-[var(--green)]" : "border-[var(--red)]")}
            data-veredito={plano.metaPossivel ? "possivel" : "impossivel"}
          >
            {plano.semestres.length === 0 ? (
              <p>Pelas marcas, não falta nenhuma matéria. Falta conferir as {g.estrutura.chCompl} h de atividades complementares.</p>
            ) : perfil.id !== "personalizado" ? (
              <p data-resumo-perfil>
                No ritmo <strong>{perfil.nome}</strong> ({perfil.id === "impossivel" ? `até ${g.estrutura.chMaxPeriodo} h por semestre` : perfil.faixa}),
                você termina em <strong>{plano.semestres.length} {plano.semestres.length === 1 ? "semestre" : "semestres"}</strong>: {plano.nFalta}{" "}
                {plano.nFalta === 1 ? "matéria" : "matérias"} e {plano.chFalta} h, em média{" "}
                {(plano.nFalta / plano.semestres.length).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} matérias e{" "}
                {Math.round(plano.chFalta / plano.semestres.length)} h por semestre.
                {empate && (
                  <span className="mt-1 block text-xs text-muted-foreground" data-empate={empate.igual.id}>
                    Aqui dá o mesmo plano que o {empate.igual.nome}: {empate.texto}.
                  </span>
                )}
              </p>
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
            {plano.semestres.length > 0 && (
              <p className={cn("text-xs", fim > prazoMax ? "font-medium text-[var(--red)]" : "text-muted-foreground")} data-prazo>
                {st.periodos > 0 || atual ? (
                  <>
                    Contando {st.periodos > 0 ? `os ${st.periodos} períodos já fechados` : ""}
                    {st.periodos > 0 && atual ? " e " : ""}
                    {atual ? "o atual" : ""}, você termina no <strong>{fim}º período</strong> do curso.
                    {fim > prazoMax
                      ? ` Passa do prazo máximo de ${prazoMax} semestres: depois dele o vínculo pode ser cancelado.`
                      : fim > prazoPadrao
                        ? ` Passa do prazo padrão de ${prazoPadrao}, dentro do máximo de ${prazoMax}.`
                        : ` Dentro do prazo padrão de ${prazoPadrao} semestres.`}
                  </>
                ) : (
                  <>Ponha os períodos já cursados em Índices, ou importe o PDF do histórico, para comparar com o prazo máximo de {prazoMax} semestres.</>
                )}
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
                    {s.map((v) =>
                      v.motivo === "livre" ? (
                        <VagaOptativa key={v.code} v={v} g={g} marcas={marcas} feitas={feitasSet} />
                      ) : v.motivo === "sugerida" ? (
                        <Sugerida key={v.code} v={v} g={g} marcas={marcas} />
                      ) : (
                        <li key={v.code} className="text-sm leading-snug" data-code={v.code}>
                          <span>{v.name}</span>{" "}
                          <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">
                            {v.code} · {v.ch} h
                          </span>
                          <span className="block text-xs text-muted-foreground">{motivoTexto(v, g)}</span>
                        </li>
                      ),
                    )}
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
          <p className="text-xs text-muted-foreground" data-criterio-sugestao>
            As optativas sugeridas pesam, do mais forte ao mais fraco: continuar uma optativa ou eletiva sua, ser do mesmo departamento das suas,
            com mais peso para as de nota maior, ser obrigatória na outra estrutura do curso e liberar outras optativas. Cada sugestão a mais do
            mesmo departamento vale menos, para o plano não ficar todo num lugar só. Matéria equivalente a uma que você já pagou não entra. As notas
            vêm das linhas da aba Índices ou do PDF do histórico.
          </p>
        </section>
      )}
    </div>
  );
}
