"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Info } from "@/components/ui/info";
import { chancesFonte } from "@/content/grade/chances";
import { descreverHorario } from "@/lib/horario";
import type { Contexto, PerfilParty } from "@/lib/party";
import { CHANCE_ALTA, galera, type MateriaGalera, type Provavel, type TurmaGalera } from "@/lib/party-chances";
import type { EstadoPub } from "@/lib/party-jogo";
import { cn } from "@/lib/utils";
import { Docente } from "./agenda";
import { AvatarDe, Titulo } from "./ui";

// Onde a galera deve estar: as matérias que os outros da party têm chance alta de pagar, com quem dá cada uma e quando.
// O host calcula as chances (src/lib/party-chances.ts); aqui só entra o que é de quem está olhando.

/** De 5 em 5: a estimativa não tem precisão para mais do que isso, nem para prometer 100%. */
const redonda = (p: number) => Math.min(95, Math.round(p / 5) * 5);
const NA_TURMA = 15; // chance de estar nesta turma, para a pessoa aparecer ao lado do horário
const DEVE_ESTAR = 30; // e para o cartão da pergunta dizer que ela deve estar lá
const VISIVEIS = 4; // professores e horários antes do "ver todas"

const PORQUE: Record<string, string> = {
  "já pagou": "você já pagou",
  "está pagando agora": "você está pagando agora",
  "não é da estrutura dela": "não é da sua estrutura",
  "sem turma no semestre": "sem turma no semestre",
};

function Pessoa({ estado, q }: { estado: EstadoPub; q: Provavel }) {
  return (
    <span className="flex items-center gap-1.5 text-xs" data-chance-de={q.apelido} data-p={redonda(q.p)}>
      <AvatarDe estado={estado} apelido={q.apelido} tam={20} />
      <span className="max-w-24 truncate">{q.apelido}</span>
      <span className={cn("font-mono", q.p >= CHANCE_ALTA ? "text-[#4fd18b]" : "text-[#a99c84]")}>{redonda(q.p)}%</span>
    </span>
  );
}

function Turma({ estado, t, lim }: { estado: EstadoPub; t: TurmaGalera; lim: { inicio: string; fim: string } | null }) {
  const quem = t.quem.filter((q) => q.p >= NA_TURMA);
  return (
    <li className="flex items-start justify-between gap-2 text-sm" data-galera-turma={t.turma}>
      <span className="min-w-0">
        <span className={t.cabe ? "text-[#f1e6d0]" : "text-[#a99c84]"}>{descreverHorario(t.periodos, lim ?? undefined)}</span>{" "}
        <span className="whitespace-nowrap font-mono text-[11px] text-[#a99c84]">
          T{t.turma}
          {!t.cabe && " · fora do seu horário"}
        </span>
      </span>
      {quem.length > 0 && (
        <span className="flex shrink-0 flex-wrap justify-end gap-x-2 gap-y-1">
          {quem.slice(0, 4).map((q) => (
            <span key={q.apelido} className="flex items-center gap-1 font-mono text-[11px] text-[#cbbfa8]" data-na-turma={q.apelido}>
              <AvatarDe estado={estado} apelido={q.apelido} tam={18} />
              {redonda(q.p)}%
            </span>
          ))}
        </span>
      )}
    </li>
  );
}

function Materia({ estado, m, lim, gosto, aberta, aoAbrir }: { estado: EstadoPub; m: MateriaGalera; lim: { inicio: string; fim: string } | null; gosto: Set<string>; aberta: boolean; aoAbrir: () => void }) {
  const [tudo, setTudo] = useState(false);
  const nTurmas = m.professores.reduce((a, g) => a + g.turmas.length, 0);
  const cortados = tudo ? m.professores : m.professores.slice(0, VISIVEIS).map((g) => ({ ...g, turmas: g.turmas.slice(0, VISIVEIS) }));
  const escondidas = nTurmas - cortados.reduce((a, g) => a + g.turmas.length, 0);
  return (
    <li className="rounded-2xl border border-[#3a342a] bg-[#221e18]" data-galera-materia={m.code}>
      <button type="button" aria-expanded={aberta} onClick={aoAbrir} className="flex min-h-14 w-full items-center gap-3 p-3 text-left">
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{m.name}</span>
          {(m.porque || m.quero) && <span className="block text-xs text-[#a99c84]">{m.porque ? (PORQUE[m.porque] ?? m.porque) : "optativa: marque Quero na Grade para ela entrar na sua"}</span>}
          <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1.5">
            {m.quem.map((q) => (
              <Pessoa key={q.apelido} estado={estado} q={q} />
            ))}
          </span>
        </span>
        <ChevronDown aria-hidden className={cn("size-5 shrink-0 text-[#a99c84] transition-transform", aberta && "rotate-180")} />
      </button>
      {aberta && (
        <div className="space-y-3 border-t border-[#3a342a] p-3">
          <ul className="space-y-3">
            {cortados.map((g) => (
              <li key={g.ids.join() || "a-definir"} data-galera-professor={g.ids.join(",")}>
                {g.ids.length ? g.ids.map((id) => <Docente key={id} id={id} gosto={gosto.has(id)} />) : <p className="py-2 text-sm text-[#a99c84]">Professor a definir</p>}
                <ul className="space-y-1.5 pl-9">
                  {g.turmas.map((t) => (
                    <Turma key={t.turma} estado={estado} t={t} lim={lim} />
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          {(escondidas > 0 || tudo) && nTurmas > VISIVEIS && (
            <button type="button" onClick={() => setTudo(!tudo)} className="min-h-9 text-sm text-[#e6a93f] underline-offset-4 hover:underline" data-ver-turmas>
              {tudo ? "Mostrar menos" : `Ver todas as ${nTurmas} turmas`}
            </button>
          )}
        </div>
      )}
    </li>
  );
}

export function ListaGalera({ estado, meuApelido, motor, lim, perfil }: { estado: EstadoPub; meuApelido: string; motor: Contexto; lim: { inicio: string; fim: string } | null; perfil: PerfilParty }) {
  const { chances } = estado;
  const { estrutura, marcas, bloqueios } = perfil;
  // o perfil é um objeto novo a cada render: refaz a lista só quando muda algo que entra nela
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const lista = useMemo(() => galera(motor, perfil, meuApelido, chances ?? []), [motor, meuApelido, chances, estrutura, marcas, bloqueios]);
  const [aberta, setAberta] = useState<string | null | undefined>(undefined); // undefined = ninguém mexeu ainda
  const primeira = lista[0]?.code;
  useEffect(() => {
    if (aberta === undefined && primeira) setAberta(primeira);
  }, [aberta, primeira]);
  const gosto = new Set(perfil.professores ?? []);
  const posso = lista.filter((m) => !m.porque);
  const nao = lista.filter((m) => m.porque);
  const bloco = (ms: MateriaGalera[]) => (
    <ul className="space-y-2">
      {ms.map((m) => (
        <Materia key={m.code} estado={estado} m={m} lim={lim} gosto={gosto} aberta={aberta === m.code} aoAbrir={() => setAberta(aberta === m.code ? null : m.code)} />
      ))}
    </ul>
  );
  const outros = estado.jogadores.filter((j) => j.apelido !== meuApelido);
  const calculando = outros.some((j) => !chances?.some((c) => c.a === j.apelido));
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

/** O passo da fase 1: título, explicação e a lista. */
export function PassoGalera(p: Parameters<typeof ListaGalera>[0]) {
  return (
    <div className="space-y-4">
      <div>
        <Titulo>Onde a galera deve estar</Titulo>
        <p className="mt-1 flex items-center gap-1 text-sm text-[#cbbfa8]">
          A chance de cada um, quem dá e quando.
          <Info jogo titulo="De onde sai a chance">
            <p>É estimativa, tirada do que cada um já pagou, está pagando e quer, e dos horários, limites e respostas da pessoa. Quem marcou Quero ou aceitou uma turma sobe na conta.</p>
            <p>
              A base são escolhas reais: {chancesFonte.decisoes.toLocaleString("pt-BR")}, de {chancesFonte.alunos} alunos do C&amp;T ({chancesFonte.de} a {chancesFonte.ate}), nos dados abertos da UFRN. Testada nas matrículas de 2024, quando ela dizia perto de 65%, aconteceu em 61% dos casos.
            </p>
            <p>Entre as turmas pesa a nota do professor: cada ponto a mais multiplicou por {chancesFonte.notaVezes.toLocaleString("pt-BR")} os pedidos de matrícula.</p>
          </Info>
        </p>
      </div>
      <ListaGalera {...p} />
    </div>
  );
}

/** Quem da party deve estar nesta turma, para o cartão das perguntas. Nada, se ninguém. */
export function DevemEstar({ estado, meuApelido, code, turma }: { estado: EstadoPub; meuApelido: string; code: string; turma: string }) {
  const quem = (estado.chances ?? [])
    .filter((c) => c.a !== meuApelido)
    .map((c) => ({ a: c.a, p: c.m.find((m) => m[0] === code)?.[2].find((t) => t[0] === turma)?.[1] ?? 0 }))
    .filter((x) => x.p >= DEVE_ESTAR)
    .sort((x, y) => y.p - x.p);
  if (!quem.length) return null;
  const nomes = quem.slice(0, 3).map((x) => x.a);
  const texto = quem.length > 3 ? `${nomes.join(", ")} e mais ${quem.length - 3}` : nomes.length > 1 ? `${nomes.slice(0, -1).join(", ")} e ${nomes.at(-1)}` : nomes[0];
  return (
    <p className="flex items-center gap-2 text-sm text-[#cbbfa8]" data-devem-estar={quem.map((x) => x.a).join(",")}>
      <span className="flex -space-x-1.5">
        {quem.slice(0, 3).map((x) => (
          <AvatarDe key={x.a} estado={estado} apelido={x.a} tam={22} />
        ))}
      </span>
      {texto} {quem.length > 1 ? "devem" : "deve"} estar nesta turma
    </p>
  );
}
