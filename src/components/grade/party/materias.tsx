"use client";
import { useDeferredValue, useMemo, useState } from "react";
import { ChevronDown, Star } from "lucide-react";
import { Info } from "@/components/ui/info";
import { chancesFonte } from "@/content/grade/chances";
import { docentes, docentesConsulta } from "@/content/grade/docentes";
import { notaTexto } from "@/lib/docentes";
import { alternarProfessor } from "@/lib/grade-store";
import { descreverHorario } from "@/lib/horario";
import type { Contexto, PerfilParty } from "@/lib/party";
import { CHANCE_ALTA } from "@/lib/party-chances";
import type { EstadoPub } from "@/lib/party-jogo";
import { galera, genteDe, obrigatoriasAbertas, optativasMinhas, procurar, verMateria, type MateriaVista, type Provavel, type TurmaVista } from "@/lib/party-materias";
import { juntarNomes, type Sugestao } from "@/lib/party-optativas";
import { cn } from "@/lib/utils";
import { AvatarDe, Titulo } from "./ui";

// As matérias da party: onde a galera deve estar, as optativas sugeridas e as obrigatórias, cada uma com todos os
// professores e turmas. As chances vêm do host (src/lib/party-chances.ts); o resto é conta do navegador da pessoa.

type Lim = { inicio: string; fim: string } | null;

/** De 5 em 5: a estimativa não tem precisão para mais do que isso, nem para prometer 100%. */
const redonda = (p: number) => Math.min(95, Math.round(p / 5) * 5);
const NA_TURMA = 15; // chance de estar nesta turma, para a pessoa aparecer ao lado do horário
const DEVE_ESTAR = 30; // e para o cartão da pergunta dizer que ela deve estar lá
const dia = (iso: string) => iso.split("-").reverse().join("/");

const PORQUE: Record<string, string> = {
  "já pagou": "você já pagou",
  "está pagando agora": "você está pagando agora",
  "não é da estrutura dela": "não é da sua estrutura",
  "sem turma no semestre": "sem turma no semestre",
};
const plural = (n: number, um: string, mais: string) => `${n} ${n === 1 ? um : mais}`;

export function Docente({ id, gosto }: { id: string; gosto: boolean }) {
  const d = docentes[id];
  if (!d) return null;
  return (
    <span className="flex items-center gap-1.5">
      <button type="button" aria-pressed={gosto} aria-label={`Gosto de ${d.nome}`} onClick={() => alternarProfessor(id)} className="-ml-2 grid size-10 shrink-0 place-items-center rounded-full hover:bg-white/10" data-gosto={id}>
        <Star aria-hidden className={cn("size-5", gosto ? "fill-[#e6a93f] text-[#e6a93f]" : "text-[#a99c84]")} />
      </button>
      <span className="min-w-0 text-sm">
        {d.nome} <span className="whitespace-nowrap text-[#a99c84]">{d.nota !== undefined ? `nota ${notaTexto(d.nota)}` : "sem nota"}</span>
      </span>
    </span>
  );
}

function Pessoa({ estado, q }: { estado: EstadoPub; q: Provavel }) {
  return (
    <span className="flex items-center gap-1.5 text-xs" data-chance-de={q.apelido} data-p={redonda(q.p)}>
      <AvatarDe estado={estado} apelido={q.apelido} tam={20} />
      <span className="max-w-24 truncate">{q.apelido}</span>
      <span className={cn("font-mono", q.p >= CHANCE_ALTA ? "text-[#4fd18b]" : "text-[#a99c84]")}>{redonda(q.p)}%</span>
    </span>
  );
}

function Turma({ estado, t, lim, aoEscolher }: { estado: EstadoPub; t: TurmaVista; lim: Lim; aoEscolher?: (turma: string | null) => void }) {
  const quem = t.quem.filter((q) => q.p >= NA_TURMA);
  const nao = !t.cabe ? "fora do seu horário" : t.bate ? `bate com ${t.bate}` : "";
  return (
    <li className="flex items-center justify-between gap-3 text-sm" data-turma-da={t.turma}>
      <span className="min-w-0">
        <span className={nao ? "text-[#a99c84]" : "text-[#f1e6d0]"}>{descreverHorario(t.periodos, lim ?? undefined)}</span>
        <span className="block text-xs text-[#a99c84]">
          Turma {t.turma}
          {nao && ` · ${nao}`}
        </span>
        {quem.length > 0 && (
          <span className="mt-1 flex flex-wrap gap-x-2.5 gap-y-1">
            {quem.slice(0, 6).map((q) => (
              <span key={q.apelido} className="flex items-center gap-1 font-mono text-[11px] text-[#cbbfa8]" data-na-turma={q.apelido}>
                <AvatarDe estado={estado} apelido={q.apelido} tam={18} />
                {redonda(q.p)}%
              </span>
            ))}
          </span>
        )}
      </span>
      {aoEscolher && (t.escolhida || !nao) && (
        <button
          type="button"
          aria-pressed={t.escolhida}
          onClick={() => aoEscolher(t.escolhida ? null : t.turma)}
          className={cn("min-h-10 shrink-0 rounded-xl border px-3 text-sm font-semibold", t.escolhida ? "border-transparent bg-[#e6a93f] text-[#16130f]" : "border-[#3a342a] bg-[#2b2620] hover:border-[#e6a93f]")}
          data-escolher={t.turma}
        >
          {t.escolhida ? "Escolhida ✓" : "Quero"}
          <span className="sr-only"> a turma {t.turma}</span>
        </button>
      )}
    </li>
  );
}

/** Quem dá a matéria, todos, com cada turma deles. Com `aoEscolher`, a pessoa pega a turma ali mesmo. */
export function TurmasDaMateria({ estado, m, lim, gosto, aoEscolher }: { estado: EstadoPub; m: MateriaVista; lim: Lim; gosto: Set<string>; aoEscolher?: (turma: string | null) => void }) {
  return (
    <ul className="space-y-3" data-turmas-de={m.code}>
      {m.professores.map((g) => (
        <li key={g.ids.join() || "a-definir"} data-professor-da={g.ids.join(",")}>
          {g.ids.length ? g.ids.map((id) => <Docente key={id} id={id} gosto={gosto.has(id)} />) : <p className="py-2 text-sm text-[#cbbfa8]">Professor a definir: o SIGAA ainda não diz quem</p>}
          <ul className="space-y-2.5 pl-9">
            {g.turmas.map((t) => (
              <Turma key={t.turma} estado={estado} t={t} lim={lim} aoEscolher={m.porque ? undefined : aoEscolher} />
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

/** "3 professores · 5 turmas" */
export function contaTurmas(m: MateriaVista): string {
  const com = new Set(m.professores.flatMap((g) => g.ids)).size;
  const turmas = m.professores.reduce((a, g) => a + g.turmas.length, 0);
  return `${com ? plural(com, "professor", "professores") : "professor a definir"} · ${plural(turmas, "turma", "turmas")}`;
}

function Materia({ estado, m, lim, gosto, motivo, aoEscolher }: { estado: EstadoPub; m: MateriaVista; lim: Lim; gosto: Set<string>; motivo?: string; aoEscolher?: (turma: string | null) => void }) {
  const [aberta, setAberta] = useState(false);
  const escolhida = m.professores.flatMap((g) => g.turmas).find((t) => t.escolhida);
  return (
    <li className={cn("rounded-2xl border bg-[#221e18]", escolhida ? "border-[#e6a93f]" : "border-[#3a342a]")} data-materia-party={m.code}>
      <button type="button" aria-expanded={aberta} onClick={() => setAberta(!aberta)} className="flex min-h-14 w-full items-center gap-3 p-3 text-left">
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{m.name}</span>
          <span className="block text-xs text-[#a99c84]">
            {m.code} · {m.ch} h · {contaTurmas(m)}
          </span>
          {(m.porque || motivo) && <span className="mt-0.5 block text-xs text-[#cbbfa8]">{m.porque ? (PORQUE[m.porque] ?? m.porque) : motivo}</span>}
          {m.quem.length > 0 && (
            <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1.5">
              {m.quem.map((q) => (
                <Pessoa key={q.apelido} estado={estado} q={q} />
              ))}
            </span>
          )}
        </span>
        {escolhida && <span className="shrink-0 font-mono text-xs text-[#e6a93f]">✓ {escolhida.turma}</span>}
        <ChevronDown aria-hidden className={cn("size-5 shrink-0 text-[#a99c84] transition-transform", aberta && "rotate-180")} />
      </button>
      {aberta && (
        <div className="border-t border-[#3a342a] p-3">
          <TurmasDaMateria estado={estado} m={m} lim={lim} gosto={gosto} aoEscolher={aoEscolher} />
        </div>
      )}
    </li>
  );
}

interface Props {
  estado: EstadoPub;
  meuApelido: string;
  motor: Contexto;
  lim: Lim;
  perfil: PerfilParty;
  aoEscolher?: (code: string, turma: string | null) => void;
}

/** O que muda as listas. O perfil é um objeto novo a cada render, e refazer tudo a cada um pesaria no celular. */
const useListas = <T,>(p: Props, extra: unknown, fazer: () => T): T => {
  const { estrutura, marcas, bloqueios, professores, ajustes } = p.perfil;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(fazer, [p.motor, p.meuApelido, p.estado.chances, estrutura, marcas, bloqueios, professores, ajustes?.aceitas, extra]);
};

/** As matérias em que os outros devem estar: as que eu posso pagar, e as que não posso num bloco fechado. */
export function ListaGalera(p: Props) {
  const { estado, meuApelido, motor, lim, perfil, aoEscolher } = p;
  const lista = useListas(p, null, () => galera(motor, perfil, genteDe(estado.chances ?? [], meuApelido)));
  const gosto = new Set(perfil.professores ?? []);
  const posso = lista.filter((m) => !m.porque);
  const nao = lista.filter((m) => m.porque);
  const bloco = (ms: MateriaVista[]) => (
    <ul className="space-y-2">
      {ms.map((m) => (
        <Materia key={m.code} estado={estado} m={m} lim={lim} gosto={gosto} aoEscolher={aoEscolher && ((t) => aoEscolher(m.code, t))} />
      ))}
    </ul>
  );
  const outros = estado.jogadores.filter((j) => j.apelido !== meuApelido);
  const calculando = outros.some((j) => !estado.chances?.some((c) => c.a === j.apelido));
  return (
    <div className="space-y-3" data-galera={lista.length}>
      {lista.length === 0 && <p className="rounded-2xl border border-dashed border-[#3a342a] p-4 text-sm text-[#a99c84]">{calculando ? "Calculando as chances…" : "Ninguém tem uma matéria com chance alta ainda. A lista muda conforme a galera marca horários e responde."}</p>}
      {bloco(posso)}
      {nao.length > 0 && (
        <details className="text-sm" open={posso.length === 0 || undefined}>
          <summary className="min-h-9 cursor-pointer py-1.5 text-[#a99c84]">Que você já pagou ou não pode agora ({nao.length})</summary>
          <div className="mt-2">{bloco(nao)}</div>
        </details>
      )}
    </div>
  );
}

/**
 * As optativas e o motivo de cada uma, na ordem que a pessoa já está vendo. Cada escolha refaz as sugestões, e sem isto a
 * lista mudava debaixo do dedo: aqui o que entra vai para o fim, e nada some enquanto o passo está aberto.
 */
function useOptativas(minhas: string[], sugestoes: Sugestao[]): Map<string, string> {
  const [vistas, setVistas] = useState<Map<string, string>>(new Map());
  const novas = [...minhas.map((c) => [c, ""] as const), ...sugestoes.map((s) => [s.code, s.porque.slice(0, 2).join("; ")] as const)].filter(([c]) => !vistas.has(c));
  if (!novas.length) return vistas;
  const todas = new Map([...vistas, ...novas]);
  setVistas(todas);
  return todas;
}

type Aba = "galera" | "optativas" | "obrigatorias";
const NOME_ABA: Record<Aba, string> = { galera: "Da galera", optativas: "Optativas para você", obrigatorias: "Obrigatórias" };

/** O passo da fase 1: as listas de matérias, e a busca em todas as da estrutura. */
export function PassoMaterias({ sugestoes, comGalera, ...p }: Props & { sugestoes: Sugestao[]; comGalera: boolean }) {
  const { estado, meuApelido, motor, lim, perfil, aoEscolher } = p;
  const abas: Aba[] = [...(comGalera ? (["galera"] as const) : []), "optativas", "obrigatorias"];
  const [escolhida, setAba] = useState<Aba>("galera");
  const aba = abas.includes(escolhida) ? escolhida : abas[0];
  const [busca, setBusca] = useState("");
  const texto = useDeferredValue(busca.trim());
  const procurando = texto.length >= 2;
  const gosto = new Set(perfil.professores ?? []);
  const gente = useMemo(() => genteDe(estado.chances ?? [], meuApelido), [estado.chances, meuApelido]);
  const minhas = useListas(p, null, () => optativasMinhas(motor, perfil));
  const optativas = useOptativas(minhas, sugestoes);
  const lista = useListas(p, `${aba} ${procurando ? texto : ""} ${[...optativas.keys()]}`, () => {
    const codigos = procurando ? procurar(motor, perfil, texto) : aba === "optativas" ? [...optativas.keys()] : aba === "obrigatorias" ? obrigatoriasAbertas(motor, perfil) : [];
    return codigos.flatMap((c) => verMateria(motor, perfil, c, gente) ?? []);
  });
  const motivo = (m: MateriaVista) => {
    if (m.obrigatoria) return undefined;
    if (perfil.ajustes?.aceitas?.[m.code]) return "você escolheu esta";
    return perfil.marcas[m.code] === "quero" ? "você marcou Quero na Grade" : optativas.get(m.code);
  };
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <Titulo>Matérias e professores</Titulo>
        <Info jogo titulo="Sobre estas listas" className="mt-2">
          <p>
            Turmas e professores são do SIGAA, consultado em {dia(docentesConsulta.data)}. A nota, de 0 a 10, é a que os alunos dão ao professor lá.
          </p>
          <p>As optativas são as que você já pode pagar e combinam com o que você pagou, marcou e tirou de nota. O jogo usa as primeiras para completar a sua semana.</p>
          {comGalera && (
            <p>
              A chance de cada um é estimativa, tirada do que a pessoa pagou, quer e respondeu, e de {chancesFonte.decisoes.toLocaleString("pt-BR")} escolhas reais de {chancesFonte.alunos} alunos do C&amp;T ({chancesFonte.de} a {chancesFonte.ate}). Testada nas matrículas de 2024, quando ela dizia perto de 65%, aconteceu em 61% dos casos.
            </p>
          )}
        </Info>
      </div>
      <input
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Procurar matéria ou professor"
        aria-label="Procurar matéria ou professor"
        className="block h-12 w-full rounded-xl border border-[#3a342a] bg-[#0f0d0a] px-3 text-base text-[#f1e6d0] outline-none placeholder:text-[#8d816c] focus:border-[#e6a93f]"
        data-busca-party
      />
      {!procurando && (
        <div role="tablist" aria-label="Quais matérias" className="flex flex-wrap gap-1.5">
          {abas.map((a) => (
            <button
              key={a}
              type="button"
              role="tab"
              aria-selected={a === aba}
              onClick={() => setAba(a)}
              className={cn("min-h-10 rounded-xl border px-3 text-sm", a === aba ? "border-transparent bg-[#e6a93f] font-semibold text-[#16130f]" : "border-[#3a342a] bg-[#221e18] hover:bg-[#2b2620]")}
              data-aba={a}
            >
              {NOME_ABA[a]}
            </button>
          ))}
        </div>
      )}
      {!procurando && aba === "galera" ? (
        <ListaGalera {...p} />
      ) : lista.length ? (
        <ul className="space-y-2" data-lista-materias={procurando ? "busca" : aba}>
          {lista.map((m) => (
            <Materia key={m.code} estado={estado} m={m} lim={lim} gosto={gosto} motivo={motivo(m)} aoEscolher={aoEscolher && ((t) => aoEscolher(m.code, t))} />
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-[#3a342a] p-4 text-sm text-[#a99c84]" data-lista-vazia>
          {procurando
            ? "Nenhuma matéria da sua estrutura com turma, nem professor, com esse texto."
            : aba === "optativas"
              ? perfil.ajustes?.soMinhas
                ? "Você pediu só as optativas que marcou. Dá para mudar nos limites."
                : "Nenhuma optativa que você já pode pagar cabe nos seus horários e limites."
              : "Nenhuma obrigatória que você já pode pagar tem turma no semestre."}
        </p>
      )}
    </div>
  );
}

/** Quem da party deve estar nesta turma, para o cartão das perguntas. Nada, se ninguém. */
export function DevemEstar({ estado, meuApelido, code, turma }: { estado: EstadoPub; meuApelido: string; code: string; turma: string }) {
  const quem = (genteDe(estado.chances ?? [], meuApelido).get(code)?.turmas.get(turma) ?? []).filter((x) => x.p >= DEVE_ESTAR).sort((x, y) => y.p - x.p);
  if (!quem.length) return null;
  return (
    <p className="flex items-center gap-2 text-sm text-[#cbbfa8]" data-devem-estar={quem.map((x) => x.apelido).join(",")}>
      <span className="flex -space-x-1.5">
        {quem.slice(0, 3).map((x) => (
          <AvatarDe key={x.apelido} estado={estado} apelido={x.apelido} tam={22} />
        ))}
      </span>
      {juntarNomes(quem.map((x) => x.apelido))} {quem.length > 1 ? "devem" : "deve"} estar nesta turma
    </p>
  );
}
