"use client";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { docentes, docentesDaTurma } from "@/content/grade/docentes";
import { docentesDe, notaTexto } from "@/lib/docentes";
import { useGrade } from "@/lib/grade-store";
import type { Contexto, PerfilParty } from "@/lib/party";
import type { Ajustes } from "@/lib/party-ajustes";
import { cn } from "@/lib/utils";
import { Info } from "@/components/ui/info";
import { PassoLimites, PassoPerguntas } from "./agenda";
import { LIMITE_JOGADORES, TODAS_AULAS, type EstadoPub, type JogadorPub, type PessoaSemana } from "@/lib/party-jogo";
import { svgDaSemana } from "@/lib/party-imagem";
import { escolherTurma } from "@/lib/party-materias";
import type { Sugestao } from "@/lib/party-optativas";
import { mandarImagem, svgParaPng } from "@/lib/svg-png";
import { ListaGalera, PassoMaterias } from "./materias";
import { Avatar, AvatarDe, Botao, Confete, corDe, CORES, Hud, mola, molaMole, sigla, Tela, Titulo } from "./ui";

const DIAS = [
  { d: "2", curto: "Seg" },
  { d: "3", curto: "Ter" },
  { d: "4", curto: "Qua" },
  { d: "5", curto: "Qui" },
  { d: "6", curto: "Sex" },
  { d: "7", curto: "Sáb" },
];
const AULAS = [...[1, 2, 3, 4, 5, 6].map((a) => `M${a}`), ...[1, 2, 3, 4, 5, 6].map((a) => `T${a}`), ...[1, 2, 3, 4].map((a) => `N${a}`)];

const BASE_DOCENTES = { docentes, porTurma: docentesDaTurma, media: 0 };

/** Quem dá a turma, com a nota dos alunos; ★ nos que esta pessoa marcou (os dos outros não aparecem). */
function Professores({ code, turma }: { code: string; turma: string }) {
  const gosto = useGrade().professores ?? [];
  const ids = docentesDe(BASE_DOCENTES, code, turma);
  if (!ids.length) return <span className="block text-xs text-[#a99c84]">professor a definir</span>;
  return (
    <span className="block text-xs text-[#cbbfa8]" data-professores-turma={`${code}/${turma}`}>
      {ids.map((id) => {
        const d = docentes[id];
        return `${gosto.includes(id) ? "★ " : ""}${d.nome}${d.nota !== undefined ? ` (${notaTexto(d.nota)})` : ""}`;
      }).join(" · ")}
    </span>
  );
}

function Cabecalho({ estado, hud }: { estado: EstadoPub; hud: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-[#3a342a] bg-[#221e18] text-2xl" aria-hidden>
        {estado.emoji}
      </span>
      <div className="min-w-0">
        <Hud>{hud}</Hud>
        <p className="truncate text-lg font-semibold" data-party-titulo>
          {estado.nome}
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- sala de espera

export function TelaSala({
  estado,
  meuId,
  souHost,
  link,
  aoComecar,
  aoExpulsar,
  aoSair,
}: {
  estado: EstadoPub;
  meuId: string;
  souHost: boolean;
  link: string;
  aoComecar: () => void;
  aoExpulsar: (id: string) => void;
  aoSair: () => void;
}) {
  const [copiado, setCopiado] = useState(false);
  const host = estado.jogadores.find((j) => j.host);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {}
  };
  return (
    <Tela id="sala">
      <Cabecalho estado={estado} hud="sala de espera" />
      <div>
        <Hud>
          na party · {estado.jogadores.length} {estado.jogadores.length === 1 ? "pessoa" : "pessoas"}
        </Hud>
        <ul className="mt-2 grid grid-cols-2 gap-2" data-jogadores>
          <AnimatePresence>
            {estado.jogadores.map((j) => (
              <motion.li
                key={j.id}
                layout
                initial={{ scale: 0, rotate: -12, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={molaMole}
                className={cn("relative flex items-center gap-2 rounded-2xl border bg-[#221e18] p-2.5", j.id === meuId ? "border-[#e6a93f]" : "border-[#3a342a]")}
                data-jogador={j.apelido}
              >
                <Avatar avatar={j.avatar} tam={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {j.apelido}
                    {j.host && " 👑"}
                  </span>
                  <span className="block truncate text-[11px] text-[#a99c84]">
                    {j.estrutura} · {j.pagas} pagas
                  </span>
                </span>
                {souHost && !j.host && (
                  <button type="button" onClick={() => aoExpulsar(j.id)} aria-label={`Tirar ${j.apelido} da party`} className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-[#3a342a] text-xs hover:bg-[#ff7a6b]" data-expulsar={j.apelido}>
                    ✕
                  </button>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
          {estado.jogadores.length < LIMITE_JOGADORES && (
            <motion.li
              className="flex min-h-16 items-center justify-center rounded-2xl border border-dashed border-[#3a342a] p-2.5 text-xs text-[#a99c84]"
              animate={{ opacity: [0.45, 1, 0.45] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              aria-hidden
            >
              {estado.jogadores.length === 1 ? "esperando a galera…" : "cabe mais gente…"}
            </motion.li>
          )}
        </ul>
      </div>

      <div className="rounded-2xl border border-dashed border-[#e6a93f]/60 bg-[#e6a93f]/5 p-4">
        <Hud className="text-[#e6a93f]">convite</Hud>
        <p className="mt-1 break-all font-mono text-xs text-[#cbbfa8]" data-convite>
          {link}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Botao variante="secundario" onClick={copiar} className="min-h-10 px-4 text-sm" data-copiar-convite>
            {copiado ? "Copiado ✓" : "Copiar link"}
          </Botao>
          {typeof navigator !== "undefined" && "share" in navigator && (
            <Botao variante="secundario" className="min-h-10 px-4 text-sm" onClick={() => navigator.share({ title: estado.nome, text: `Bora montar o semestre ${estado.semestre} junto?`, url: link }).catch(() => {})}>
              Mandar no grupo
            </Botao>
          )}
        </div>
        <p className="mt-2 text-xs text-[#a99c84]">
          {estado.publica ? "A party também aparece no lobby." : "Só quem tiver o link acha a party."}
          {estado.comSenha && " Passe a senha por fora: ela não vai no link."}
        </p>
      </div>

      {souHost ? (
        <Botao onClick={aoComecar} data-comecar>
          {estado.jogadores.length === 1 ? "Começar sozinho" : `Começar com ${estado.jogadores.length}`} ▸
        </Botao>
      ) : (
        <p className="text-center text-[#cbbfa8]" data-esperando-host>
          Esperando {host?.apelido ?? "o host"} começar
          <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.2 }}>
            …
          </motion.span>
        </p>
      )}
      <Botao variante="fantasma" onClick={aoSair} data-sair>
        {souHost ? "Fechar a party" : "Sair da party"}
      </Botao>
    </Tela>
  );
}

// ---------------------------------------------------------------- horários livres

const PRESETS: { t: string; f: (b: string) => boolean }[] = [
  { t: "Manhãs", f: (b) => b[1] === "M" && b[0] !== "7" },
  { t: "Tardes", f: (b) => b[1] === "T" && b[0] !== "7" },
  { t: "Noites", f: (b) => b[1] === "N" && b[0] !== "7" },
  { t: "Sábado", f: (b) => b[0] === "7" },
];

function vibe(h: number) {
  if (h <= 180) return "de boa 😌";
  if (h <= 300) return "normal 🙂";
  if (h <= 420) return "puxado 😤";
  return "modo insano 💀";
}

/** Semana para pintar: toque alterna; arrastar pinta (ou apaga) tudo por onde o dedo passa. */
function GradePintar({ livres, cor, travada, aoMudar }: { livres: Set<string>; cor: string; travada: boolean; aoMudar: (n: Set<string>) => void }) {
  const pintando = useRef<{ modo: boolean; n: Set<string> } | null>(null);
  const aplicar = (b: string) => {
    const p = pintando.current;
    if (!p || p.n.has(b) === p.modo) return;
    const n = new Set(p.n);
    if (p.modo) n.add(b);
    else n.delete(b);
    p.n = n;
    aoMudar(n);
  };
  const celula = (el: Element | null) => (el instanceof HTMLElement ? el.closest<HTMLElement>("[data-aula]")?.dataset.aula : undefined);
  return (
    <div
      className={cn("select-none", travada && "pointer-events-none opacity-60")}
      style={{ touchAction: "none" }}
      onPointerDown={(e) => {
        const b = celula(e.target as Element);
        if (!b) return;
        // no toque o navegador prende o ponteiro na primeira célula; solto para o pointermove achar as outras
        const alvo = e.target as HTMLElement;
        if (alvo.hasPointerCapture?.(e.pointerId)) alvo.releasePointerCapture(e.pointerId);
        pintando.current = { modo: !livres.has(b), n: new Set(livres) };
        aplicar(b);
      }}
      onPointerMove={(e) => {
        if (!pintando.current) return;
        const b = celula(document.elementFromPoint(e.clientX, e.clientY));
        if (b) aplicar(b);
      }}
      onPointerUp={() => (pintando.current = null)}
      onPointerCancel={() => (pintando.current = null)}
      onPointerLeave={() => (pintando.current = null)}
      data-grade-pintar
    >
      <div className="grid grid-cols-[2rem_repeat(6,1fr)] gap-[3px] text-center">
        <span />
        {DIAS.map((d) => (
          <span key={d.d} className="pb-1 font-mono text-[11px] text-[#a99c84]">
            {d.curto}
          </span>
        ))}
        {AULAS.map((a) => (
          <Linha key={a} a={a} livres={livres} cor={cor} />
        ))}
      </div>
    </div>
  );
}

function Linha({ a, livres, cor }: { a: string; livres: Set<string>; cor: string }) {
  return (
    <>
      <span className={cn("self-center font-mono text-[10px] text-[#a99c84]", (a === "T1" || a === "N1") && "mt-1.5")}>{a}</span>
      {DIAS.map((d) => {
        const b = d.d + a;
        const on = livres.has(b);
        return (
          <motion.button
            key={b}
            type="button"
            data-aula={b}
            aria-pressed={on}
            aria-label={`${d.curto} ${a}: ${on ? "livre" : "ocupado"}`}
            animate={{ backgroundColor: on ? cor : "#221e18", scale: on ? 1 : 0.94 }}
            transition={{ duration: 0.15 }}
            className={cn("h-6 rounded-[5px] border border-black/20", (a === "T1" || a === "N1") && "mt-1.5")}
          />
        );
      })}
    </>
  );
}

type Passo = "horários" | "limites" | "matérias" | "perguntas";
const PASSOS: Passo[] = ["horários", "limites", "matérias", "perguntas"];

/** Fase 1: quando estou livre, quanto aguento, as matérias com quem dá cada uma e as perguntas sobre as turmas sugeridas. */
export function TelaHorarios({
  estado,
  meuId,
  souHost,
  motor,
  lim,
  perfil,
  horas,
  sugestoes,
  pronto,
  aoMudar,
  aoPronto,
  aoRodar,
  aoSair,
}: {
  estado: EstadoPub;
  meuId: string;
  souHost: boolean;
  motor: Contexto;
  lim: { inicio: string; fim: string } | null;
  perfil: PerfilParty;
  horas: { escolhido: number; sigaa: number }; // o que a pessoa escolheu (0 = auto) e o teto do SIGAA; o número que vale está no perfil
  sugestoes: Sugestao[] | null;
  pronto: boolean;
  aoMudar: (p: { bloqueios?: string[]; chMax?: number; ajustes?: Ajustes }) => void;
  aoPronto: (p: boolean) => void;
  aoRodar: () => void;
  aoSair: () => void;
}) {
  const [passo, setPasso] = useState<Passo>("horários");
  const [semPerguntas, setSemPerguntas] = useState(false);
  const { bloqueios, chMax } = perfil;
  const ajustes = perfil.ajustes ?? {};
  const livres = useMemo(() => {
    const b = new Set(bloqueios);
    return new Set(TODAS_AULAS.filter((x) => !b.has(x)));
  }, [bloqueios]);
  const eu = estado.jogadores.find((j) => j.id === meuId);
  const cor = corDe(eu?.avatar.c ?? 0);
  const prontos = estado.jogadores.filter((j) => j.pronto).length;
  const mudarLivres = (n: Set<string>) => aoMudar({ bloqueios: TODAS_AULAS.filter((b) => !n.has(b)) });
  // sozinho não há galera para procurar; e um host com o site antigo aberto não manda as chances
  const comGalera = estado.jogadores.length > 1 && estado.chances !== undefined;
  const n = PASSOS.indexOf(passo);
  const ultimo = n === PASSOS.length - 1;
  const ir = (p: Passo) => {
    setPasso(p);
    window.scrollTo({ top: 0 });
  };
  const comum = { estado, meuApelido: eu?.apelido ?? "", motor, lim, perfil };
  return (
    <Tela id="horarios">
      <Cabecalho estado={estado} hud={`fase 1 · ${pronto ? "pronto" : passo}`} />
      {!pronto && (
        <ol className="grid grid-cols-4 gap-2" aria-label="Passos" data-passo={passo}>
          {PASSOS.map((t, i) => (
            <li key={t}>
              <button type="button" aria-current={i === n ? "step" : undefined} disabled={livres.size === 0} onClick={() => ir(t)} className="w-full space-y-1 py-1 text-left disabled:opacity-50" data-ir-passo={t}>
                <span className={cn("block h-1.5 rounded-full", i <= n ? "bg-[#e6a93f]" : "bg-[#3a342a]")} />
                <span className={cn("block font-mono text-[11px]", i === n ? "text-[#f1e6d0]" : "text-[#a99c84]")}>{t}</span>
              </button>
            </li>
          ))}
        </ol>
      )}

      {pronto ? (
        <div data-estou-pronto>
          <Titulo>Tudo pronto!</Titulo>
          <p className="mt-1 text-sm text-[#cbbfa8]">{souHost ? "Rode quando a galera estiver pronta." : "Esperando o host rodar a party…"}</p>
        </div>
      ) : passo === "horários" ? (
        <>
          <div>
            <Titulo>Quando você está livre?</Titulo>
            <p className="mt-1 text-sm text-[#cbbfa8]">Pinte as aulas que servem. Dá para arrastar o dedo.</p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Atalhos">
            {PRESETS.map((p) => {
              const bs = TODAS_AULAS.filter(p.f);
              const todos = bs.every((b) => livres.has(b));
              return (
                <motion.button
                  key={p.t}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  aria-pressed={todos}
                  onClick={() => {
                    const n = new Set(livres);
                    for (const b of bs) if (todos) n.delete(b);
                    else n.add(b);
                    mudarLivres(n);
                  }}
                  className={cn("min-h-9 rounded-full border px-3 text-sm", todos ? "border-transparent text-[#16130f]" : "border-[#3a342a] bg-[#221e18]")}
                  style={todos ? { background: cor } : undefined}
                  data-preset={p.t}
                >
                  {p.t}
                </motion.button>
              );
            })}
            <button type="button" onClick={() => mudarLivres(new Set())} className="min-h-9 rounded-full px-3 text-sm text-[#a99c84] underline-offset-4 hover:underline">
              Limpar
            </button>
          </div>
          <GradePintar livres={livres} cor={cor} travada={false} aoMudar={mudarLivres} />
          <p className="font-mono text-xs text-[#a99c84]" data-livres={livres.size}>
            {livres.size} aulas livres por semana
          </p>
        </>
      ) : passo === "limites" ? (
        <PassoLimites chMax={chMax} escolhido={horas.escolhido} sigaa={horas.sigaa} vibe={vibe(chMax)} ajustes={ajustes} travada={false} aoMudar={aoMudar} />
      ) : passo === "matérias" ? (
        <PassoMaterias {...comum} sugestoes={sugestoes ?? []} comGalera={comGalera} aoEscolher={(code, turma) => aoMudar({ ajustes: escolherTurma(ajustes, code, turma) })} />
      ) : (
        <PassoPerguntas {...comum} sugestoes={sugestoes} aoMudar={(a) => aoMudar({ ajustes: a })} aoAcabar={setSemPerguntas} />
      )}

      {!pronto && !ultimo && (
        <Botao onClick={() => ir(PASSOS[n + 1])} disabled={livres.size === 0} data-proximo>
          Próximo ▸
        </Botao>
      )}
      {(pronto || ultimo) && (
        <Botao variante={pronto ? "secundario" : semPerguntas ? "primario" : "fantasma"} onClick={() => aoPronto(!pronto)} data-pronto>
          {pronto ? "Editar de novo" : semPerguntas ? "Pronto!" : "Pular o resto e ficar pronto"}
        </Botao>
      )}
      {!pronto && !ultimo && (
        <Botao variante="fantasma" onClick={() => aoPronto(true)} disabled={livres.size === 0} data-pular-tudo>
          Pular e ficar pronto
        </Botao>
      )}

      <div className="flex flex-wrap items-center gap-2" aria-label="Quem já está pronto">
        {estado.jogadores.map((j) => (
          <motion.span key={j.id} className="relative" animate={{ scale: j.pronto ? [1, 1.25, 1] : 1 }} transition={mola} data-pronto-de={j.apelido} data-ok={j.pronto || undefined}>
            <Avatar avatar={j.avatar} tam={36} titulo={`${j.apelido}${j.pronto ? ", pronto" : ""}`} className={j.pronto ? "" : "opacity-50"} />
            {j.pronto && <span className="absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full bg-[#4fd18b] text-[10px] text-[#0f1a12]">✓</span>}
          </motion.span>
        ))}
        <span className="font-mono text-xs text-[#a99c84]">
          {prontos}/{estado.jogadores.length} prontos
        </span>
      </div>
      {souHost && pronto && (
        <Botao onClick={aoRodar} data-rodar>
          {prontos === estado.jogadores.length ? "Rodar a party ▸" : `Rodar mesmo assim (${prontos}/${estado.jogadores.length})`}
        </Botao>
      )}
      {pronto && comGalera && (
        <div className="space-y-2">
          <Hud>onde a galera deve estar</Hud>
          <ListaGalera {...comum} />
        </div>
      )}
      <Botao variante="fantasma" onClick={aoSair} data-sair>
        {souHost ? "Fechar a party" : "Sair da party"}
      </Botao>
    </Tela>
  );
}

// ---------------------------------------------------------------- votação

function MiniSemana({ blocos, cor }: { blocos: string[]; cor: string }) {
  const set = new Set(blocos);
  const usadas = AULAS.filter((a) => DIAS.some((d) => set.has(d.d + a)));
  const turnos = [...new Set(usadas.map((a) => a[0]))];
  const linhas = AULAS.filter((a) => turnos.includes(a[0]));
  return (
    <div className="grid grid-cols-[1.8rem_repeat(6,1fr)] gap-[2px] text-center" aria-hidden>
      <span />
      {DIAS.map((d) => (
        <span key={d.d} className="font-mono text-[10px] text-[#a99c84]">
          {d.curto}
        </span>
      ))}
      {linhas.map((a) => (
        <MiniLinha key={a} a={a} set={set} cor={cor} />
      ))}
    </div>
  );
}

function MiniLinha({ a, set, cor }: { a: string; set: Set<string>; cor: string }) {
  return (
    <>
      <span className="font-mono text-[9px] leading-[14px] text-[#a99c84]">{a}</span>
      {DIAS.map((d, i) => (
        <motion.span
          key={d.d}
          className="h-3.5 rounded-[3px]"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1, backgroundColor: set.has(d.d + a) ? cor : "#2b2620" }}
          transition={{ delay: 0.25 + i * 0.03 }}
        />
      ))}
    </>
  );
}

function Pensando() {
  return (
    <div className="flex flex-col items-center gap-5 py-16 text-center" data-pensando>
      <div className="relative h-24 w-40" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <motion.span
            key={i}
            className="absolute left-1/2 top-0 h-24 w-16 rounded-xl border border-[#3a342a]"
            style={{ background: CORES[i], marginLeft: -32 }}
            animate={{ x: [0, (i - 1.5) * 34, 0], rotate: [0, (i - 1.5) * 12, 0], y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 1.3, delay: i * 0.08, ease: "easeInOut" }}
          />
        ))}
      </div>
      <Titulo className="text-2xl sm:text-3xl">Embaralhando as turmas…</Titulo>
      <p className="text-sm text-[#a99c84]">O host está montando a grade de cada um com o que já foi combinado.</p>
    </div>
  );
}

export function TelaVotacao({
  estado,
  meuId,
  souHost,
  aoVotar,
  aoPular,
  aoVerSemana,
  aoSair,
}: {
  estado: EstadoPub;
  meuId: string;
  souHost: boolean;
  aoVotar: (n: number, sim: boolean) => void;
  aoPular: () => void;
  aoVerSemana: () => void;
  aoSair: () => void;
}) {
  const p = estado.proposta;
  const eu = estado.jogadores.find((j) => j.id === meuId);
  const meuApelido = eu?.apelido ?? "";
  const votoMeu = p ? p.votos[meuApelido] : undefined;
  const voto = p && p.quem.includes(meuApelido) && votoMeu === undefined && !p.fim;
  const corCard = CORES[((p?.n ?? 1) * 3) % CORES.length];
  return (
    <Tela id="votacao">
      <div className="flex items-center justify-between gap-3">
        <Cabecalho estado={estado} hud={`fase 2 · votação${p ? ` · rodada ${p.n}` : ""}`} />
        <span className="shrink-0 rounded-full border border-[#3a342a] px-3 py-1 font-mono text-xs" data-n-pactos={estado.pactos.length}>
          🤝 {estado.pactos.length}
        </span>
      </div>

      {!p ? (
        <Pensando />
      ) : (
        <div className="relative" style={{ perspective: 1200 }}>
          <AnimatePresence mode="wait">
            <motion.article
              key={p.n}
              initial={{ rotateY: -90, opacity: 0, y: 40 }}
              animate={{ rotateY: 0, opacity: 1, y: 0 }}
              exit={{ rotateY: 90, opacity: 0, y: -20 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-3xl border-2 bg-[#221e18] p-5"
              style={{ borderColor: corCard }}
              data-proposta={p.n}
            >
              <Hud>quem topa pagar junto?</Hud>
              <h3 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl" data-proposta-materia>
                {p.name}
              </h3>
              <p className="mt-1 text-sm text-[#cbbfa8]">
                Turma {p.turma} · {p.horario}
              </p>
              <Professores code={p.code} turma={p.turma} />
              <div className="mt-4">
                <MiniSemana blocos={p.blocos} cor={corCard} />
              </div>
              <ul className="mt-5 flex flex-wrap gap-3" data-votantes>
                {p.ja.map((a) => (
                  <li key={`ja-${a}`} className="flex flex-col items-center gap-1 text-center" data-ja={a}>
                    <span className="relative">
                      <AvatarDe estado={estado} apelido={a} tam={44} />
                      <span className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full bg-[#4fd18b] text-[11px] text-[#0f1a12]">🤝</span>
                    </span>
                    <span className="max-w-16 truncate text-[11px] text-[#a99c84]">{a} · já topou</span>
                  </li>
                ))}
                {p.quem.map((a) => {
                  const v = p.votos[a];
                  return (
                    <li key={a} className="flex flex-col items-center gap-1 text-center" data-votante={a} data-voto={v === undefined ? "" : v ? "sim" : "nao"}>
                      <motion.span
                        className="relative rounded-full"
                        animate={v === undefined ? { boxShadow: ["0 0 0 0px #e6a93f55", "0 0 0 8px #e6a93f00"] } : { scale: [1.3, 1] }}
                        transition={v === undefined ? { repeat: Infinity, duration: 1.4 } : mola}
                      >
                        <AvatarDe estado={estado} apelido={a} tam={44} />
                        <AnimatePresence>
                          {v !== undefined && (
                            <motion.span
                              initial={{ scale: 0, rotate: -45 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={mola}
                              className={cn("absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full text-[11px] font-bold", v ? "bg-[#4fd18b] text-[#0f1a12]" : "bg-[#ff7a6b] text-[#1f0f0c]")}
                            >
                              {v ? "✓" : "✕"}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.span>
                      <span className="max-w-16 truncate text-[11px] text-[#cbbfa8]">{a}</span>
                    </li>
                  );
                })}
              </ul>

              <AnimatePresence>
                {p.fim && (
                  <motion.div
                    className="absolute inset-0 grid place-items-center bg-[#16130f]/70 backdrop-blur-[2px]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    data-resultado={p.fim.fechou ? "fechou" : "nao"}
                    role="status"
                  >
                    <motion.div
                      initial={{ scale: 3, rotate: -25, opacity: 0 }}
                      animate={p.fim.fechou ? { scale: 1, rotate: -8, opacity: 1 } : { scale: 1, rotate: 6, opacity: 1, x: [0, -14, 12, -8, 6, 0] }}
                      transition={p.fim.fechou ? { type: "spring", stiffness: 300, damping: 14 } : { duration: 0.6 }}
                      className={cn("rounded-2xl border-4 px-5 py-3 text-center", p.fim.fechou ? "border-[#4fd18b] text-[#4fd18b]" : "border-[#ff7a6b] text-[#ff7a6b]")}
                    >
                      <p className="text-4xl font-black uppercase tracking-tight">{p.fim.fechou ? "Fechado!" : "Não fechou"}</p>
                      <p className="mt-1 max-w-56 text-sm font-medium text-[#f1e6d0]">
                        {p.fim.fechou
                          ? `${[...p.ja, ...p.fim.sim].join(", ")} na turma ${p.turma}`
                          : p.fim.sim.length
                            ? `Só ${p.fim.sim.join(", ")} topou`
                            : "Ninguém topou essa"}
                      </p>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.article>
          </AnimatePresence>
          {p.fim?.fechou && <Confete chave={p.n} />}
        </div>
      )}

      {p && voto && (
        <motion.div className="space-y-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <div className="grid grid-cols-2 gap-3">
            <Botao variante="sim" onClick={() => aoVotar(p.n, true)} className="min-h-16 text-xl" data-votar="sim">
              Bora 🤝
            </Botao>
            <Botao variante="nao" onClick={() => aoVotar(p.n, false)} className="min-h-16 text-xl" data-votar="nao">
              Passo
            </Botao>
          </div>
          <p className="flex items-center gap-1 text-xs text-[#a99c84]">
            Bora entra na sua grade; Passo tira a matéria.
            <Info jogo titulo="Como funciona a votação">
              <p>O jogo propõe uma turma por vez, a que serve a mais gente. Ela fecha com duas pessoas ou mais no Bora.</p>
              <p>Quem vota Passo não paga essa matéria agora. A cada votação, a grade de todo mundo é refeita.</p>
            </Info>
          </p>
        </motion.div>
      )}
      {p && !p.fim && !voto && (
        <p className="text-center text-sm text-[#cbbfa8]" data-aguardando>
          {votoMeu !== undefined ? `Você votou ${votoMeu ? "Bora" : "Passo"}. Esperando os outros…` : "Você não está nessa: assista e reaja."}
        </p>
      )}
      {p?.fim && estado.pensando && <p className="text-center font-mono text-xs text-[#a99c84]">próxima rodada…</p>}

      {estado.pactos.length > 0 && (
        <details className="rounded-2xl border border-[#3a342a] bg-[#221e18]/70 p-3" data-pactos>
          <summary className="cursor-pointer font-mono text-xs uppercase tracking-[0.18em] text-[#a99c84]">pactos fechados ({estado.pactos.length})</summary>
          <ul className="mt-2 space-y-2">
            {estado.pactos.map((x) => (
              <li key={`${x.code}/${x.turma}`} className="flex items-center gap-2 text-sm">
                <span className="flex -space-x-2">
                  {x.quem.map((a) => (
                    <AvatarDe key={a} estado={estado} apelido={a} tam={24} />
                  ))}
                </span>
                <span className="min-w-0 truncate">
                  {x.name} · {x.turma}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {souHost && (
        <div className="grid gap-2 sm:grid-cols-2">
          {p && !p.fim && (
            <Botao variante="secundario" onClick={aoPular} data-pular>
              Encerrar esta votação
            </Botao>
          )}
          <Botao variante="secundario" onClick={aoVerSemana} data-ver-semana>
            Ir para as semanas ▸
          </Botao>
        </div>
      )}
      <Botao variante="fantasma" onClick={aoSair} data-sair>
        {souHost ? "Fechar a party" : "Sair da party"}
      </Botao>
    </Tela>
  );
}

// ---------------------------------------------------------------- semana final

function SemanaDe({ pessoa, estado }: { pessoa: PessoaSemana; estado: EstadoPub }) {
  const corMateria = new Map(pessoa.escolhas.map((e, i) => [e.code, CORES[i % CORES.length]]));
  const porBloco = new Map<string, (typeof pessoa.escolhas)[number]>();
  for (const e of pessoa.escolhas) for (const b of e.blocos) porBloco.set(b, e);
  const usadas = AULAS.filter((a) => DIAS.some((d) => porBloco.has(d.d + a)));
  return (
    <div className="space-y-4">
      {usadas.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#3a342a] p-4 text-sm text-[#a99c84]">Nenhuma matéria coube na semana. Veja os avisos abaixo.</p>
      ) : (
        <div className="grid grid-cols-[2rem_repeat(6,1fr)] gap-[3px] text-center" data-semana-de={pessoa.apelido}>
          <span />
          {DIAS.map((d) => (
            <span key={d.d} className={cn("pb-1 font-mono text-[11px]", pessoa.diasLivres.some((x) => x.startsWith(d.curto.toLowerCase().slice(0, 3))) ? "text-[#4fd18b]" : "text-[#a99c84]")}>
              {d.curto}
            </span>
          ))}
          {usadas.map((a, li) => (
            <LinhaSemana key={a} a={a} li={li} porBloco={porBloco} corMateria={corMateria} estado={estado} />
          ))}
        </div>
      )}
      <ul className="space-y-2" data-escolhas>
        {pessoa.escolhas.map((e, i) => (
          <motion.li
            key={e.code}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.06 }}
            className="flex gap-3 rounded-2xl border border-[#3a342a] bg-[#221e18] p-3"
            data-escolha={`${e.code}/${e.turma}`}
          >
            <span className="mt-1 h-10 w-1.5 shrink-0 rounded-full" style={{ background: corMateria.get(e.code) }} />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold leading-snug">{e.name}</span>
              <span className="block text-xs text-[#a99c84]">
                Turma {e.turma} · {e.horario} · {e.ch} h{e.sugerida && <span className="text-[#e6a93f]"> · optativa sugerida</span>}
              </span>
              <Professores code={e.code} turma={e.turma} />
              {e.juntos.length > 0 && (
                <span className="mt-1.5 flex items-center gap-1.5 text-xs text-[#cbbfa8]">
                  <span className="flex -space-x-1.5">
                    {e.juntos.map((a) => (
                      <AvatarDe key={a} estado={estado} apelido={a} tam={20} />
                    ))}
                  </span>
                  junto com {e.juntos.join(", ")}
                </span>
              )}
            </span>
          </motion.li>
        ))}
      </ul>
      {pessoa.avisos.length > 0 && (
        <details className="text-sm text-[#a99c84]">
          <summary className="cursor-pointer">Avisos ({pessoa.avisos.length})</summary>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {pessoa.avisos.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function LinhaSemana({
  a,
  li,
  porBloco,
  corMateria,
  estado,
}: {
  a: string;
  li: number;
  porBloco: Map<string, { code: string; name: string; juntos: string[] }>;
  corMateria: Map<string, string>;
  estado: EstadoPub;
}) {
  return (
    <>
      <span className="self-center font-mono text-[10px] text-[#a99c84]">{a}</span>
      {DIAS.map((d, di) => {
        const e = porBloco.get(d.d + a);
        return (
          <motion.span
            key={d.d}
            initial={{ opacity: 0, scale: 0.4, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.05 * di + 0.03 * li, ...mola }}
            className="relative flex h-8 items-center justify-center overflow-hidden rounded-[5px] text-[10px] font-bold leading-none text-[#16130f]"
            style={{ background: e ? corMateria.get(e.code) : "#221e18" }}
            title={e ? `${e.name}${e.juntos.length ? ` (com ${e.juntos.join(", ")})` : ""}` : undefined}
          >
            {e && sigla(e.name)}
            {e && e.juntos.length > 0 && (
              <span className="absolute bottom-0.5 right-0.5 flex gap-px">
                {e.juntos.slice(0, 3).map((j) => {
                  const av = estado.jogadores.find((x) => x.apelido === j)?.avatar;
                  return <span key={j} className="size-1.5 rounded-full ring-1 ring-black/40" style={{ background: av ? corDe(av.c) : "#888" }} />;
                })}
              </span>
            )}
          </motion.span>
        );
      })}
    </>
  );
}

/** Baixa ou compartilha a semana como PNG, feita no aparelho: a da pessoa que está na tela, ou a de todo mundo numa imagem só. */
function ImagemDaSemana({ estado, pessoa, pessoas }: { estado: EstadoPub; pessoa: PessoaSemana; pessoas: PessoaSemana[] }) {
  const [msg, setMsg] = useState("");
  const [fazendo, setFazendo] = useState(false);
  const fazer = async (quais: PessoaSemana[]) => {
    setFazendo(true);
    setMsg("Fazendo a imagem…");
    try {
      const corDaPessoa = (apelido: string) => {
        const av = estado.jogadores.find((j) => j.apelido === apelido)?.avatar;
        return av ? corDe(av.c) : "#888888";
      };
      const { svg, w, h } = svgDaSemana({ titulo: quais.length > 1 ? estado.nome : `A semana de ${quais[0].apelido}`, semestre: estado.semestre, pessoas: quais, cores: CORES, corDaPessoa, sigla });
      const r = await mandarImagem(await svgParaPng(svg, w, h), quais.length > 1 ? "nossa-semana.png" : "minha-semana.png");
      setMsg(r === "baixou" ? "Imagem salva." : "");
    } catch {
      setMsg("Não deu para fazer a imagem neste navegador. Tire um print da tela.");
    } finally {
      setFazendo(false);
    }
  };
  return (
    <div className="space-y-2" data-imagem>
      <div className="flex flex-wrap gap-2">
        <Botao variante="secundario" disabled={fazendo} onClick={() => fazer([pessoa])}>
          Imagem desta semana
        </Botao>
        {pessoas.length > 1 && (
          <Botao variante="secundario" disabled={fazendo} onClick={() => fazer(pessoas)}>
            Imagem de todo mundo
          </Botao>
        )}
      </div>
      <p role="status" className="min-h-4 text-xs text-[#a99c84]">
        {msg}
      </p>
    </div>
  );
}

export function TelaSemana({ estado, meuId, souHost, aoSair }: { estado: EstadoPub; meuId: string; souHost: boolean; aoSair: () => void }) {
  const semana = estado.semana;
  const meuApelido = estado.jogadores.find((j) => j.id === meuId)?.apelido;
  const pessoas = useMemo(() => {
    const ps = semana?.pessoas ?? [];
    return [...ps.filter((p) => p.apelido === meuApelido), ...ps.filter((p) => p.apelido !== meuApelido)];
  }, [semana, meuApelido]);
  const [sel, setSel] = useState(0);
  const pessoa = pessoas[Math.min(sel, pessoas.length - 1)];
  if (!semana || !pessoa) return null;
  const jog: JogadorPub | undefined = estado.jogadores.find((j) => j.apelido === pessoa.apelido);
  return (
    <Tela id="semana">
      <Cabecalho estado={estado} hud="fase 3 · a semana de cada um" />
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Pessoas">
        {pessoas.map((p, i) => (
          <motion.button
            key={p.apelido}
            type="button"
            role="tab"
            aria-selected={i === sel}
            onClick={() => setSel(i)}
            whileTap={{ scale: 0.9 }}
            className={cn("flex shrink-0 flex-col items-center gap-1 rounded-2xl border px-3 py-2", i === sel ? "border-[#e6a93f] bg-[#e6a93f]/10" : "border-[#3a342a] bg-[#221e18]")}
            data-pessoa={p.apelido}
          >
            <AvatarDe estado={estado} apelido={p.apelido} tam={36} />
            <span className="max-w-20 truncate text-xs">{p.apelido === meuApelido ? "Você" : p.apelido}</span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={pessoa.apelido} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3 }} className="space-y-4">
          <div className="flex items-center gap-3">
            {jog ? <Avatar avatar={jog.avatar} tam={56} /> : <AvatarDe estado={estado} apelido={pessoa.apelido} tam={56} />}
            <div>
              <Titulo className="text-2xl sm:text-3xl">{pessoa.apelido === meuApelido ? "Sua semana" : `Semana de ${pessoa.apelido}`}</Titulo>
              <p className="font-mono text-xs text-[#a99c84]" data-semana-resumo>
                {pessoa.escolhas.length} matérias · {pessoa.ch} h de {pessoa.chMax} h
                {pessoa.diasLivres.length > 0 && ` · livre: ${pessoa.diasLivres.join(", ")}`}
              </p>
            </div>
          </div>
          <SemanaDe pessoa={pessoa} estado={estado} />
        </motion.div>
      </AnimatePresence>

      {semana.juntas.length > 0 && (
        <div className="space-y-2" data-juntas>
          <Hud>turmas que vocês pagam juntos</Hud>
          <ul className="space-y-2">
            {semana.juntas.map((t) => (
              <li key={`${t.code}/${t.turma}`} className="rounded-2xl border border-[#3a342a] bg-[#221e18] p-3 text-sm">
                <span className="flex items-center gap-2">
                  <span className="flex -space-x-2">
                    {t.quem.map((a) => (
                      <AvatarDe key={a} estado={estado} apelido={a} tam={26} />
                    ))}
                  </span>
                  <span className="min-w-0 font-semibold">
                    {t.name} · {t.turma}
                  </span>
                </span>
                <span className="mt-1 block text-xs text-[#a99c84]">{t.horario}</span>
                <Professores code={t.code} turma={t.turma} />
                {t.fora.length > 0 && (
                  <span className="mt-1 block text-xs text-[#a99c84]">
                    De fora: {t.fora.map((f) => `${f.apelido} (${f.porque})`).join("; ")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      <ImagemDaSemana estado={estado} pessoa={pessoa} pessoas={pessoas} />
      <p className="flex items-center gap-1 text-xs text-[#a99c84]">
        Turma aberta não é vaga garantida.
        <Info jogo titulo="Sobre estas grades">
          <p>A matrícula é no SIGAA, e é lá que a vaga se confirma. As turmas são de {estado.semestre}, do SIGAA público.</p>
          <p>O número ao lado do professor é a nota, de 0 a 10, que os alunos dão a ele no SIGAA, dos dados abertos da UFRN. Ela e os professores que você marcou pesam entre as turmas que cabem.</p>
        </Info>
      </p>
      <Botao variante="secundario" onClick={aoSair} data-sair>
        {souHost ? "Fechar a party" : "Sair da party"}
      </Botao>
    </Tela>
  );
}
