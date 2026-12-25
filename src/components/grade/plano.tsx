"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Info } from "@/components/ui/info";
import { cn } from "@/lib/utils";
import { entradasDosPerfis, planejar, satisfaz, PERFIS, type ContextoSugestao, type EntradaPlano, type Grade, type Item, type PerfilRitmo, type Plano as PlanoT, type Vaga } from "@/lib/grade";
import { marcar, setGrade, type GradeState, type Marca } from "@/lib/grade-store";
import { situacaoDoSemestre } from "@/lib/horario";
import { encaixe, turmasNoPlano } from "@/lib/plano-turmas";
import { estruturas } from "@/content/grade/dados";
import { MarcaBotoes } from "./comum";
import type { Destino } from "./comeco";
import { br, carregarTurmas, hojeIso, type DadosTurmas } from "./turmas";

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * Um passo do plano. Com `resumo`, o passo pode ficar recolhido: a linha do resumo diz o essencial, e o resto abre num
 * toque. Quem já marcou as matérias em outro lugar não precisa passar por elas de novo para ver o plano.
 */
function Passo({ n, titulo, info, resumo, fechado, children }: { n: number; titulo: string; info?: React.ReactNode; resumo?: React.ReactNode; fechado?: boolean; children: React.ReactNode }) {
  const [aberto, setAberto] = useState(!fechado);
  const numero = <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-xs text-background">{n}</span>;
  return (
    <section className="space-y-3 rounded-lg border bg-card/60 p-3 sm:p-4" aria-labelledby={`passo-${n}`} data-passo-n={n}>
      <div className="flex items-start gap-2">
        {numero}
        <div className="min-w-0 flex-1">
          <h2 id={`passo-${n}`} className="text-base font-semibold leading-6">
            {titulo}
            {info && <Info titulo={titulo}>{info}</Info>}
          </h2>
          {resumo && <p className="text-sm text-muted-foreground">{resumo}</p>}
        </div>
        {resumo && (
          <button type="button" aria-expanded={aberto} aria-controls={`passo-${n}-corpo`} onClick={() => setAberto((x) => !x)} className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-md border px-2.5 text-xs font-medium hover:bg-accent pointer-coarse:min-h-11" data-acao="abrir-passo">
            {aberto ? "Fechar" : "Mudar"}
            <ChevronDown className={cn("size-4 transition-transform", aberto && "rotate-180")} aria-hidden />
          </button>
        )}
      </div>
      {aberto && (
        <div id={`passo-${n}-corpo`} className="space-y-3">
          {children}
        </div>
      )}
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

/** Numa busca do próximo semestre: dá para querer a matéria, mas ela vai para mais tarde. */
const SemTurma = () => <span className="block text-xs text-[var(--hl)]" data-sem-turma>sem turma no próximo semestre: entra num dos seguintes</span>;

/**
 * Optativa que o site pôs numa vaga, com os motivos. "Quero esta" fixa a sugestão como Quero; "Trocar" mostra as
 * próximas melhores para a mesma vaga e uma busca, e a escolhida vira Quero no lugar.
 */
function Sugerida({ v, g, marcas, semTurma }: { v: Vaga; g: Grade; marcas: Record<string, Marca>; semTurma?: string[] }) {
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
          {semTurma?.includes(code) && <SemTurma />}
        </span>
        <button
          type="button"
          onClick={() => {
            marcar(code, "quero", it.name);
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
            onClick={() => marcar(v.code, "quero", v.name)}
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
function VagaOptativa({ v, g, marcas, feitas, semTurma }: { v: Vaga; g: Grade; marcas: Record<string, Marca>; feitas: Set<string>; semTurma?: string[] }) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const q = semAcento(busca.trim());
  const livres = [...g.itens.values()].filter((it) => !it.obrigatoria && !marcas[it.code]);
  const lista = q
    ? livres.filter((it) => semAcento(`${it.code} ${it.name}`).includes(q)).slice(0, 8)
    : livres
        .filter((it) => satisfaz(it.pre, (c) => feitas.has(c)) && !semTurma?.includes(it.code))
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
                  {semTurma?.includes(it.code) && <SemTurma />}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    marcar(it.code, "quero", it.name);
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

/** O próximo semestre vem em destaque e aberto; os outros, numa linha com os nomes, que abre num toque. */
function Semestre({ n, s, aberto, proximo, children }: { n: number; s: Vaga[]; aberto: boolean; proximo: boolean; children: React.ReactNode }) {
  const ch = s.reduce((a, v) => a + v.ch, 0);
  const resumo = (
    <span className="shrink-0 text-sm font-normal text-muted-foreground" data-resumo>
      {s.length} {s.length === 1 ? "matéria" : "matérias"} · {ch} h
    </span>
  );
  if (proximo)
    return (
      <li className="scroll-mt-32 rounded-xl border-2 border-foreground/70 bg-card p-4" data-semestre={n}>
        <h3 className="flex flex-wrap items-baseline justify-between gap-x-3 text-lg font-semibold">
          <span>Próximo semestre</span>
          {resumo}
        </h3>
        {children}
      </li>
    );
  return (
    <li className="scroll-mt-32 rounded-lg border bg-card" data-semestre={n}>
      <details open={aberto} className="group">
        <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-3 px-3 py-2 [&::-webkit-details-marker]:hidden">
          <h3 className="font-semibold">Semestre {n}</h3>
          {resumo}
          <ChevronDown className="ml-auto size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
          <span className="w-full truncate text-sm text-muted-foreground group-open:hidden">{s.map((v) => v.name).join(", ")}</span>
        </summary>
        <div className="px-3 pb-3">{children}</div>
      </details>
    </li>
  );
}

export function Plano({ g, st, destino }: { g: Grade; st: GradeState; destino?: (Destino & { n: number }) | null }) {
  const [mostrar, setMostrar] = useState(false);
  const [todos, setTodos] = useState(false); // todos os semestres abertos, e não só o próximo
  const [busca, setBusca] = useState("");
  // veio de uma pergunta do começo da página: o plano já aparece montado, no pedaço que responde a ela
  const n = destino?.n;
  const alvo = destino?.alvo;
  // as turmas do próximo semestre entram na conta; se não carregarem, o plano sai sem elas
  const [turmas, setTurmas] = useState<DadosTurmas | "sem" | null>(null);
  useEffect(() => {
    let vivo = true;
    carregarTurmas().then((x) => vivo && setTurmas(x), () => vivo && setTurmas("sem"));
    return () => {
      vivo = false;
    };
  }, []);
  // começadas as aulas, o próximo semestre já é outro, e as turmas dele não estão aqui
  const doProximo = turmas && turmas !== "sem" && situacaoDoSemestre(turmas.lim, hojeIso()) === "futuro" ? turmas : null;
  const abertas = useMemo(() => (doProximo ? turmasNoPlano(g, doProximo.porCodigo) : null), [g, doProximo]);
  const semTurma = useMemo(() => abertas?.semTurma ?? [], [abertas]);
  const pode = mostrar && turmas !== null;
  useEffect(() => {
    if (alvo) setMostrar(true);
  }, [n, alvo]);
  useEffect(() => {
    if (!alvo || !pode) return;
    const t = setTimeout(() => document.querySelector(alvo === "proximo" ? '[data-semestre="1"], [data-veredito]' : "[data-plano]")?.scrollIntoView({ block: "start" }), 60);
    return () => clearTimeout(t);
  }, [n, alvo, pode]);
  const marcas = st.marcas;
  const jaMarcou = Object.keys(marcas).length > 0;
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
    return { feitas: [...de("feita"), ...(contar ? de("cursando") : [])], quero: [...de("quero"), ...(contar ? [] : de("cursando"))], ...abertas };
  }, [marcas, contar, abertas]);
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
    if (!pode) return null;
    const ents = entradasDosPerfis(g, { ...base, sugerir: ctx });
    return Object.fromEntries(Object.entries(ents).map(([id, e]) => [id, { e, p: planejar(g, e) }])) as Record<PerfilRitmo, { e: EntradaPlano; p: PlanoT }>;
  }, [pode, g, base, ctx]);
  const entrada: EntradaPlano | null = useMemo(() => {
    if (!pode) return null;
    return perfil.id === "personalizado" ? { ...base, meta: st.meta, chMax, sugerir: ctx } : porPerfil![perfil.id].e;
  }, [pode, perfil.id, base, st.meta, chMax, ctx, porPerfil]);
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
  const nome = (c: string) => g.itens.get(c)?.name ?? c;
  // o que a pessoa já poderia pagar, mas não tem turma: ficou para depois, e ela precisa saber por quê
  const adiadas = useMemo(
    () => (plano ? plano.semestres.slice(1).flat().filter((v) => v.motivo !== "sugerida" && semTurma.includes(v.code) && satisfaz(g.itens.get(v.code)!.pre, (c) => feitasSet.has(c))) : []),
    [plano, semTurma, g, feitasSet],
  );
  const horarios = useMemo(() => (doProximo && plano?.semestres[0] ? encaixe(doProximo.porCodigo, plano.semestres[0].map((v) => v.code)) : null), [doProximo, plano]);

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
      <Passo
        n={1}
        titulo="Obrigatórias que você já pagou ou está pagando"
        fechado={jaMarcou}
        resumo={
          <span data-contagem-obrig>
            {obrig.filter((it) => marcas[it.code] === "feita").length} de {obrig.length} obrigatórias pagas
            {obrig.some((it) => marcas[it.code] === "cursando") && `, ${obrig.filter((it) => marcas[it.code] === "cursando").length} pagando`}.
          </span>
        }
        info={
          <>
            <p>
              Toque para marcar como paga. As que você está pagando (marque em Matérias ou pelo PDF do histórico) aparecem em azul; tocar nelas
              também as marca como pagas.
            </p>
            <p>O plano se refaz sozinho quando você muda uma marca. O semestre 1 dele é o próximo.</p>
          </>
        }
      >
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
                onClick={() => marcar(it.code, "feita", it.name)}
                className={cn(
                  "min-h-9 rounded-md border px-2 py-1 text-left text-xs leading-tight pointer-coarse:min-h-11",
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
          </span>
          <Info titulo="Contar o que estou pagando">
            <p>Desmarque para planejar como se fosse reprovar: a matéria volta ao plano (optativa entra como &quot;quero&quot;).</p>
          </Info>
        </label>
      </Passo>

      <Passo
        n={2}
        titulo="Optativas que você já pagou, está pagando ou quer pagar"
        fechado={jaMarcou}
        resumo={
          chOptConta >= g.estrutura.chOptMin
            ? `${chOptConta} h marcadas: o mínimo de ${g.estrutura.chOptMin} h está coberto.`
            : `${chOptConta} h marcadas de ${g.estrutura.chOptMin} h. O plano sugere as que faltam.`
        }
      >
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

      <Passo
        n={3}
        titulo="Ritmo"
        info={
          <>
            <p>
              O Humanamente impossível enche cada semestre até o teto de horas, na ordem. Os outros usam o máximo da faixa como teto, repartem as
              matérias por igual e terminam pelo menos um semestre depois do ritmo anterior, quando a média ainda cabe na faixa. Optativa conta como
              uma matéria.
            </p>
            <p>
              O SIGAA deixa até {g.estrutura.chMaxPeriodo} h por semestre nesta estrutura. Prazo padrão do curso: {prazoPadrao} semestres; máximo: {prazoMax}.
            </p>
          </>
        }
      >
        <div role="radiogroup" aria-label="Ritmo do plano" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {PERFIS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={perfil.id === p.id}
              data-perfil={p.id}
              onClick={() => perfil.id !== p.id && setGrade({ perfil: p.id }, `Ritmo do plano: ${p.nome}.`)}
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
        {perfil.id === "personalizado" && (
          <div className="flex flex-wrap gap-6">
            <Stepper id="meta" rotulo="Semestres que faltam" valor={st.meta} min={1} max={14} passo={1} onChange={(v) => setGrade({ meta: v })} sufixo="semestres" />
            <Stepper id="teto" rotulo="Teto por semestre" valor={chMax} min={60} max={g.estrutura.chMaxPeriodo} passo={30} onChange={(v) => setGrade({ chMax: v })} sufixo="horas" />
          </div>
        )}
        <button type="button" onClick={() => setMostrar(true)} className="min-h-11 rounded-md bg-foreground px-4 text-sm font-semibold text-background" data-acao="montar">
          {mostrar ? "Plano montado (atualiza sozinho)" : "Montar plano"}
        </button>
      </Passo>

      {plano && (
        <section aria-labelledby="resultado" className="scroll-mt-32 space-y-4" data-plano>
          <h2 id="resultado" className="text-lg font-semibold">
            Seu plano
            <Info titulo="Como o plano é montado">
              <p>
                Ele respeita pré-requisito (semestre anterior) e correquisito (mesmo semestre ou antes), põe primeiro a cadeia mais longa para não
                atrasar o fim e reparte o resto por igual. As {g.estrutura.chCompl} h de atividades complementares não entram.
              </p>
              <p data-criterio-sugestao>
                As optativas sugeridas pesam, do mais forte ao mais fraco: continuar uma optativa ou eletiva sua; ser do mesmo departamento das suas,
                com mais peso para as de nota maior; ser obrigatória em outra estrutura do curso; e liberar outras optativas. Cada sugestão a mais do
                mesmo departamento vale menos. As notas vêm da aba Índices ou do PDF do histórico.
              </p>
            </Info>
          </h2>
          <div
            className={cn("space-y-2 rounded-lg border-2 p-3 text-sm", plano.metaPossivel ? "border-[var(--green)]" : "border-[var(--hl)]")}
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
                Dá em <strong>{plano.minimo} semestres</strong>, e o plano abaixo mostra como. Em {st.meta} não cabe
                {plano.cadeiaCritica.length >= plano.minimo ? (
                  <>
                    , porque esta cadeia de pré-requisitos precisa de um semestre por matéria:{" "}
                    {plano.cadeiaCritica.map((c) => g.itens.get(c)?.name ?? c).join(" → ")}.
                  </>
                ) : (
                  <>
                    , porque faltam {plano.chFalta} h e o teto é de {chMax} h por semestre.
                  </>
                )}
              </p>
            )}
            {plano.semestres.length > 0 && (
              <p className={cn("text-xs", fim > prazoMax ? "border-l-4 border-[var(--hl)] pl-2 font-medium" : "text-muted-foreground")} data-prazo>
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
            <p key={a} className="border-l-4 border-[var(--hl)] pl-2 text-sm">
              {a}
            </p>
          ))}

          <p className="text-xs text-muted-foreground" data-turmas-no-plano={doProximo?.semestre ?? ""}>
            {doProximo
              ? `No próximo semestre só entra matéria com turma em ${doProximo.semestre} para o C&T, sem choque de horário (consulta de ${br(doProximo.data)}). Dos seguintes ainda não há turmas. Confira no SIGAA antes da matrícula.`
              : "O plano não sabe quais turmas vão abrir: confira no SIGAA antes da matrícula."}
          </p>
          <ol className="space-y-3">
            {plano.semestres.map((s, i) => (
              <Semestre key={i} n={i + 1} s={s} aberto={i === 0 || todos} proximo={i === 0}>
                <ul className={cn("mt-2 space-y-1.5", i === 0 && "lg:grid lg:grid-cols-2 lg:gap-x-8 lg:gap-y-2 lg:space-y-0")}>
                  {s.map((v) =>
                    v.motivo === "livre" ? (
                      <VagaOptativa key={v.code} v={v} g={g} marcas={marcas} feitas={feitasSet} semTurma={i === 0 ? semTurma : undefined} />
                    ) : v.motivo === "sugerida" ? (
                      <Sugerida key={v.code} v={v} g={g} marcas={marcas} semTurma={i === 0 ? semTurma : undefined} />
                    ) : (
                      <li key={v.code} className="text-sm leading-snug" data-code={v.code}>
                        <span>{v.name}</span>{" "}
                        <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">
                          {v.code} · {v.ch} h
                        </span>
                        {/* obrigatória é o normal: só o que entrou por outro motivo diz qual */}
                        {v.motivo !== "obrigatoria" && <span className="block text-xs text-muted-foreground">{motivoTexto(v, g)}</span>}
                      </li>
                    ),
                  )}
                </ul>
                {i === 0 && (horarios || adiadas.length > 0 || plano.porChoque.length > 0) && (
                  <div className="mt-3 space-y-1 border-t pt-2 text-xs text-muted-foreground">
                    {horarios && (
                      <p data-horarios={horarios.cabe ? "cabe" : "bate"}>
                        {horarios.cabe
                          ? "Dá para pegar todas sem choque de horário."
                          : horarios.batem
                            ? `${nome(horarios.batem[0])} e ${nome(horarios.batem[1])} têm choque de horário em todas as turmas: fique com uma delas agora.`
                            : "Não há combinação de turmas sem choque para todas juntas: tire uma."}
                      </p>
                    )}
                    {plano.porChoque.length > 0 && <p data-por-choque={plano.porChoque.join(",")}>Bate com estas em todas as turmas, ficou para depois: {plano.porChoque.map(nome).join(", ")}.</p>}
                    {adiadas.length > 0 && <p data-adiadas={adiadas.map((v) => v.code).join(",")}>Sem turma no próximo semestre, ficou para depois: {adiadas.map((v) => v.name).join(", ")}.</p>}
                  </div>
                )}
              </Semestre>
            ))}
          </ol>
          {plano.semestres.length > 1 && (
            <button type="button" onClick={() => setTodos((x) => !x)} aria-pressed={todos} className="min-h-11 rounded-md border px-4 text-sm hover:bg-accent" data-acao="abrir-semestres">
              {todos ? "Mostrar só o próximo" : "Abrir todos os semestres"}
            </button>
          )}
        </section>
      )}
    </div>
  );
}
