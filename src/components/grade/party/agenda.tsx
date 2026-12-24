"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Info } from "@/components/ui/info";
import { docentes } from "@/content/grade/docentes";
import { notaTexto } from "@/lib/docentes";
import { alternarProfessor } from "@/lib/grade-store";
import { descreverHorario } from "@/lib/horario";
import type { Contexto, Opcao, PerfilParty } from "@/lib/party";
import { carga, type Ajustes, type Estilo } from "@/lib/party-ajustes";
import { MAX_PERGUNTAS, proximaPergunta, responder, respondidas, semRespostas, type Pergunta, type Resposta } from "@/lib/party-perguntas";
import { Botao, Hud, mola, Titulo } from "./ui";

// Passos 2 e 3 da fase 1: os limites da agenda e as perguntas sobre as turmas sugeridas. Tudo roda no navegador da
// pessoa; o host recebe os limites e as turmas aceitas e recusadas, e os outros só o motivo de alguém ficar de fora.

export const HORAS_SEMANA = 15; // 60 h no semestre = 4 aulas por semana

/** Uma linha de opções de um toque: "sem limite", 1, 2, 3… */
function Opcoes<T extends number | string>({ rotulo, info, valor, opcoes, travada, aoMudar, id }: { rotulo: string; info?: ReactNode; valor: T | undefined; opcoes: { v: T | undefined; t: string }[]; travada: boolean; aoMudar: (v: T | undefined) => void; id: string }) {
  return (
    <div className="space-y-1.5" data-limite={id}>
      <p className="flex items-center gap-1 text-sm">
        {rotulo}
        {info}
      </p>
      <div role="radiogroup" aria-label={rotulo} className="flex flex-wrap gap-1.5">
        {opcoes.map((o) => (
          <button
            key={String(o.v)}
            type="button"
            role="radio"
            aria-checked={valor === o.v}
            disabled={travada}
            onClick={() => aoMudar(o.v)}
            data-v={o.v ?? "livre"}
            className={cn("min-h-10 min-w-10 rounded-xl border px-3 text-sm disabled:opacity-50", valor === o.v ? "border-transparent bg-[#e6a93f] font-semibold text-[#16130f]" : "border-[#3a342a] bg-[#221e18] hover:bg-[#2b2620]")}
          >
            {o.t}
          </button>
        ))}
      </div>
    </div>
  );
}

const numeros = (ns: number[], sufixo = "") => [{ v: undefined, t: "sem limite" }, ...ns.map((n) => ({ v: n, t: `${n}${sufixo}` }))];
const ESTILO: { v: Estilo | undefined; t: string }[] = [
  { v: undefined, t: "Tanto faz" },
  { v: "dias", t: "Ir menos dias" },
  { v: "leve", t: "Dias mais leves" },
  { v: "janela", t: "Sem aula vaga no meio" },
];

export function PassoLimites({ chMax, vibe, ajustes, travada, aoMudar }: { chMax: number; vibe: string; ajustes: Ajustes; travada: boolean; aoMudar: (p: { chMax?: number; ajustes?: Ajustes }) => void }) {
  const muda = (p: Partial<Ajustes>) => aoMudar({ ajustes: { ...ajustes, ...p } });
  return (
    <div className="space-y-6">
      <Titulo>Quanto você aguenta?</Titulo>
      <section className="space-y-4" aria-label="Por semana">
        <Hud>por semana</Hud>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1">
              Horas de aula
              <Info jogo titulo="Horas por semana">
                <p>Cada aula da grade conta 1 hora. Uma matéria de 60 h no semestre tem 4 aulas por semana, então {chMax / HORAS_SEMANA} h por semana são {chMax} h no semestre.</p>
              </Info>
            </span>
            <span className="font-mono" data-teto={chMax}>
              {chMax / HORAS_SEMANA} h · {vibe}
            </span>
          </div>
          <input type="range" min={120} max={480} step={30} value={chMax} disabled={travada} onChange={(e) => aoMudar({ chMax: Number(e.target.value) })} className="w-full accent-[#e6a93f]" aria-label="Horas de aula por semana" aria-valuetext={`${chMax / HORAS_SEMANA} horas`} data-teto-range />
        </div>
        <Opcoes id="semN" rotulo="Máximo de matérias" valor={ajustes.semN} opcoes={numeros([3, 4, 5, 6, 7, 8])} travada={travada} aoMudar={(v) => muda({ semN: v })} />
      </section>
      <section className="space-y-4" aria-label="Por dia">
        <Hud>por dia</Hud>
        <Opcoes id="diaN" rotulo="Máximo de matérias" valor={ajustes.diaN} opcoes={numeros([1, 2, 3, 4, 5])} travada={travada} aoMudar={(v) => muda({ diaN: v })} />
        <Opcoes id="diaH" rotulo="Máximo de horas de aula" valor={ajustes.diaH} opcoes={numeros([2, 4, 6, 8, 10], " h")} travada={travada} aoMudar={(v) => muda({ diaH: v })} />
      </section>
      <section className="space-y-4" aria-label="Jeito da semana">
        <Hud>o que vale mais</Hud>
        <Opcoes id="estilo" rotulo="Entre duas agendas possíveis, prefiro…" valor={ajustes.estilo} opcoes={ESTILO} travada={travada} aoMudar={(v) => muda({ estilo: v })} />
      </section>
    </div>
  );
}

const DIAS = ["2", "3", "4", "5", "6", "7"];
const NOMES = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const AULAS = [...["M", "T"].flatMap((t) => [1, 2, 3, 4, 5, 6].map((a) => `${t}${a}`)), ...[1, 2, 3, 4].map((a) => `N${a}`)];

/** A semana em miniatura: a matéria da pergunta acesa, o resto da agenda apagado atrás. */
function Previa({ previa, foco }: { previa: Opcao; foco?: string }) {
  const de = new Map<string, boolean>();
  for (const e of previa.escolhas) for (const p of e.periodos) for (const b of p.blocos) de.set(b, de.get(b) || e.code === foco);
  const turnos = new Set([...de.keys()].map((b) => b[1]));
  return (
    <div className="grid grid-cols-[1.8rem_repeat(6,1fr)] gap-[2px] text-center" aria-hidden data-previa>
      <span />
      {NOMES.map((n) => (
        <span key={n} className="font-mono text-[10px] text-[#a99c84]">
          {n}
        </span>
      ))}
      {AULAS.filter((a) => turnos.has(a[0])).flatMap((a) => [
        <span key={a} className="font-mono text-[9px] leading-[12px] text-[#8d816c]">
          {a}
        </span>,
        ...DIAS.map((d) => {
          const f = de.get(d + a);
          return <span key={d + a} className={cn("h-3 rounded-[3px]", f === undefined ? "bg-[#2b2620]" : f || !foco ? "bg-[#e6a93f]" : "bg-[#6f6554]")} />;
        }),
      ])}
    </div>
  );
}

function ResumoAgenda({ previa }: { previa: Opcao }) {
  const c = carga(previa.escolhas);
  const itens = [
    `${previa.escolhas.length} ${previa.escolhas.length === 1 ? "matéria" : "matérias"}`,
    `${Math.round(previa.ch / HORAS_SEMANA)} h por semana`,
    `até ${c.diaN} ${c.diaN === 1 ? "matéria" : "matérias"} e ${c.diaH} h num dia`,
    previa.diasLivres.length ? `livre: ${previa.diasLivres.join(", ")}` : "aula todo dia",
  ];
  return (
    <p className="font-mono text-xs leading-relaxed text-[#cbbfa8]" data-resumo-agenda>
      {itens.join(" · ")}
    </p>
  );
}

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

/** A pergunta na tela, com o número dela e as respostas (`chave`) de que ela saiu. */
interface Vez {
  previa: Opcao | null;
  pergunta: Pergunta | null;
  n: number;
  chave: string;
}
const ENTRADA_MS = 220; // o cartão leva isso para entrar

export function PassoPerguntas({ motor, lim, perfil, aoMudar, aoAcabar, galera }: { motor: Contexto; lim: { inicio: string; fim: string } | null; perfil: PerfilParty; aoMudar: (a: Ajustes) => void; aoAcabar: (acabou: boolean) => void; galera?: (q: Pergunta) => ReactNode }) {
  const [vez, setVez] = useState<Vez | null>(null);
  const naTela = useRef<{ id: string; desde: number } | null>(null); // o cartão que a pessoa está vendo
  const [antes, setAntes] = useState<Ajustes[]>([]); // para desfazer
  const ajustes = perfil.ajustes ?? {};
  const gosto = new Set(perfil.professores ?? []);
  // a estrela não troca a pergunta que está na tela: vale para as próximas
  const chave = useMemo(() => JSON.stringify([perfil.ajustes, perfil.bloqueios, perfil.chMax, perfil.estrutura, perfil.marcas]), [perfil]);
  useEffect(() => {
    // num timer: a tela responde ao toque antes de o motor rodar
    const t = setTimeout(() => setVez({ ...proximaPergunta(motor, perfil), n: antes.length + 1, chave }), 30);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave, motor]);

  const q = vez && vez.n <= MAX_PERGUNTAS ? vez.pergunta : null;
  const acabou = !!vez && (!vez.previa || !q);
  useEffect(() => aoAcabar(acabou), [acabou, aoAcabar]);

  if (!vez) return <p className="py-10 text-center text-sm text-[#a99c84]">Montando sua agenda…</p>;
  const { previa } = vez;
  const pensando = vez.chave !== chave; // já respondeu, e o motor ainda está refazendo a agenda
  const id = q ? `${q.code}/${q.turma}` : "";
  const dizer = (r: Resposta) => {
    // num toque duplo, o segundo cairia na pergunta seguinte antes de ela aparecer: só vale com o cartão dela já na tela
    if (pensando || naTela.current?.id !== id || performance.now() < naTela.current.desde) return;
    setAntes((a) => [...a, ajustes]);
    aoMudar(responder(motor, perfil, q!, r));
  };
  const desfazer = () => {
    aoMudar(antes[antes.length - 1]);
    setAntes((a) => a.slice(0, -1));
  };
  const refazer = respondidas(ajustes) > 0 && (
    <Botao
      variante="fantasma"
      onClick={() => {
        setAntes([]);
        aoMudar(semRespostas(ajustes));
      }}
      data-refazer
    >
      Refazer as perguntas
    </Botao>
  );
  if (!previa)
    return (
      <div className="space-y-4" data-sem-agenda>
        <Titulo>Nada coube</Titulo>
        <p className="text-sm text-[#cbbfa8]">Nenhuma turma cabe nos horários e limites que você pôs. Volte e solte algum deles.</p>
        {refazer}
      </div>
    );
  if (!q)
    return (
      <div className="space-y-4" data-perguntas-fim>
        <Titulo>Sua agenda até aqui</Titulo>
        <ResumoAgenda previa={previa} />
        <Previa previa={previa} />
        <ul className="space-y-1 text-sm">
          {previa.escolhas.map((e) => (
            <li key={e.code} className="flex justify-between gap-3">
              <span className="min-w-0">{e.name}</span>
              <span className="shrink-0 font-mono text-xs text-[#a99c84]">{e.turma}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-[#cbbfa8]">A votação com a galera ainda pode mexer nela.</p>
        <div className="flex flex-wrap gap-2">
          {antes.length > 0 && (
            <Botao variante="fantasma" onClick={desfazer} data-desfazer>
              ◂ Desfazer a última
            </Botao>
          )}
          {refazer}
        </div>
      </div>
    );
  return (
    <div aria-busy={pensando} className={cn("space-y-4 transition-opacity", pensando && "opacity-50 delay-200")}>
      <div className="flex items-center justify-between">
        <Hud>pergunta {vez.n}</Hud>
        <Info jogo titulo="Como funcionam as perguntas">
          <p>O jogo monta sua agenda e pergunta sobre cada turma que entrou nela. Se você trocar uma, ele remonta tudo antes da próxima pergunta.</p>
          <p>A nota, de 0 a 10, é a que os alunos dão ao professor no SIGAA, publicada nos dados abertos da UFRN.</p>
          <p>As respostas vão para quem criou a party, que monta as grades. Os outros veem a chance de você estar em cada turma e, no fim, que você preferiu outra ou que ela passava do seu limite, mas não por causa de qual professor.</p>
        </Info>
      </div>
      <AnimatePresence mode="wait">
        <motion.article
          key={id}
          ref={(el) => {
            if (el && naTela.current?.id !== id) naTela.current = { id, desde: performance.now() + ENTRADA_MS };
          }}
          initial={{ x: 60, opacity: 0, rotate: 2 }}
          animate={{ x: 0, opacity: 1, rotate: 0 }}
          exit={{ x: -60, opacity: 0, rotate: -2 }}
          transition={{ duration: ENTRADA_MS / 1000 }}
          className="space-y-3 rounded-3xl border-2 border-[#e6a93f] bg-[#221e18] p-5"
          data-pergunta={id}
        >
          <h3 className="text-2xl font-bold leading-tight">{q.name}</h3>
          <div>
            {q.docentes.length ? q.docentes.map((id) => <Docente key={id} id={id} gosto={gosto.has(id)} />) : <p className="text-sm text-[#a99c84]">Professor a definir</p>}
            <p className="mt-1 text-sm text-[#cbbfa8]">
              Turma {q.turma} · {descreverHorario(q.periodos, lim ?? undefined)}
            </p>
          </div>
          {galera?.(q)}
          <Previa previa={previa} foco={q.code} />
        </motion.article>
      </AnimatePresence>
      <p className="text-center font-semibold">Essa turma serve?</p>
      <motion.div className="grid grid-cols-2 gap-3" transition={mola}>
        <Botao variante="sim" onClick={() => dizer("quero")} className="col-span-2" data-resposta="quero">
          Serve, quero essa
        </Botao>
        {q.outroProfessor.length > 0 && (
          <Botao variante="secundario" onClick={() => dizer("professor")} className={cn("px-3 text-sm", !q.outroHorario.length && "col-span-2")} data-resposta="professor">
            Outro professor
          </Botao>
        )}
        {q.outroHorario.length > 0 && (
          <Botao variante="secundario" onClick={() => dizer("horario")} className={cn("px-3 text-sm", !q.outroProfessor.length && "col-span-2")} data-resposta="horario">
            Outro horário
          </Botao>
        )}
        <Botao variante="fantasma" onClick={() => dizer("depois")} className="col-span-2 min-h-10 text-sm" data-resposta="depois">
          Não quero pagar essa matéria agora
        </Botao>
      </motion.div>
      {antes.length > 0 && (
        <Botao variante="fantasma" onClick={desfazer} className="min-h-10 text-sm" data-desfazer>
          ◂ Desfazer a última
        </Botao>
      )}
    </div>
  );
}
