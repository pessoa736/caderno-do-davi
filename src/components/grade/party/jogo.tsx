"use client";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { contextoDasLinhas } from "@/lib/grade";
import { lerGradeSalva, useGrade, type GradeState } from "@/lib/grade-store";
import { sugerirOptativas, type Sugestao } from "@/lib/party-optativas";
import { semRespostas } from "@/lib/party-perguntas";
import { lerParty, setParty, useParty, type PartyState } from "@/lib/party-store";
import { chances } from "@/content/grade/chances";
import { componentes, estruturas } from "@/content/grade/dados";
import { docentes, docentesConsulta, docentesDaTurma } from "@/content/grade/docentes";
import { turmas, turmasConsulta } from "@/content/grade/turmas";
import { limitesDoSemestre, turmasPorCodigo } from "@/lib/horario";
import { montarContexto, tetoDeHoras, type PerfilParty } from "@/lib/party";
import { CHANCE_ALTA } from "@/lib/party-chances";
import { limparApelido } from "@/lib/party-link";
import { lerConvite, REACOES, type Anuncio, type Avatar as AvatarT, type EstadoPub } from "@/lib/party-jogo";
import { abrirVitrine, criarParty, entrarParty, type JogoCtx, type Sessao, type Visao, type VisaoVitrine, type Vitrine } from "@/lib/party-sessao";
import type { Rede } from "@/lib/party-rede";
import { Avatar, Avisos, BarraReacoes, Letreiro, Palco, ReacoesFlutuantes } from "./ui";
import { TelaConvite, TelaCriar, TelaEntrando, TelaFim, TelaLobby, TelaTitulo, type ConfigCriar, type ResumoGrade } from "./telas-entrada";
import { TelaHorarios, TelaSala, TelaSemana, TelaVotacao } from "./telas-party";

// Jogo da party da grade (ROADMAP, seção 16). Cada tela é uma cena só, com o caminho para a próxima:
//   título → lobby (perfil + parties abertas) → criar ou entrar → sala de espera → horários → votação → semanas
// A rede é P2P (Trystero); `?rede=local` troca por BroadcastChannel entre abas, para testes.

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type TelaLocal = { k: "titulo" } | { k: "lobby" } | { k: "criar" } | { k: "convite"; sala: string; host: string; comSenha: boolean } | { k: "entrando" } | { k: "fim"; motivo: string };

type Volta = { sala: string; host: string; comSenha: boolean };
const CHAVE_VOLTA = "caderno:party-volta";
function guardarVolta(v: Volta) {
  try {
    sessionStorage.setItem(CHAVE_VOLTA, JSON.stringify({ ...v, em: Date.now() }));
  } catch {}
}
/** A volta guardada antes da recarga, uma vez só e por no máximo 30 s. O formato é o mesmo do convite, e passa pela mesma leitura. */
function pegarVolta(): Volta | null {
  try {
    const j = JSON.parse(sessionStorage.getItem(CHAVE_VOLTA) ?? "null") as (Volta & { em: number }) | null;
    sessionStorage.removeItem(CHAVE_VOLTA);
    if (!j || !(Date.now() - j.em < 30_000)) return null;
    return lerConvite(`entrar=${j.sala}.${j.host}${j.comSenha ? ".s" : ""}`);
  } catch {
    return null;
  }
}

const semSessao = (): Visao | null => null;
const semAssinar = () => () => {};

function useVisao(s: Sessao | null): Visao | null {
  const assinar = useMemo(() => (s ? (fn: () => void) => s.assinar(fn) : semAssinar), [s]);
  const get = useMemo(() => (s ? () => s.get() : semSessao), [s]);
  return useSyncExternalStore(assinar, get, semSessao);
}

function useVitrine(v: Vitrine | null): VisaoVitrine | null {
  const assinar = useMemo(() => (v ? (fn: () => void) => v.assinar(fn) : semAssinar), [v]);
  const get = useMemo(() => (v ? () => v.get() : () => null), [v]);
  return useSyncExternalStore(assinar, get, () => null);
}

/** Quem já estava na party, pulando um a um no letreiro de chegada. */
function JaNaParty({ jogadores, meuId }: { jogadores: EstadoPub["jogadores"]; meuId: string }) {
  const outros = jogadores.filter((j) => j.id !== meuId);
  if (!outros.length) return null;
  return (
    <div className="mt-6" data-letreiro-jogadores>
      <ul className="flex flex-wrap justify-center gap-3">
        {outros.slice(0, 8).map((j, i) => (
          <motion.li
            key={j.id}
            className="flex w-16 flex-col items-center gap-1"
            initial={{ scale: 0, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.45 + i * 0.12 }}
          >
            <Avatar avatar={j.avatar} tam={48} />
            <span className="w-full truncate text-center text-xs font-semibold text-[#f1e6d0]">
              {j.apelido}
              {j.host && " 👑"}
            </span>
          </motion.li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-[#a99c84]">{outros.length === 1 ? "já está aqui" : `${outros.length} já estão aqui`}</p>
    </div>
  );
}

// na sala de espera só quem chega vê o letreiro, com quem já está lá; o host acabou de abrir a party e vai direto à sala
const LETREIROS: Record<EstadoPub["fase"], [string, string]> = {
  sala: ["Entrou!", ""],
  horarios: ["Fase 1", "quando você está livre?"],
  votacao: ["Fase 2", "quem topa?"],
  semana: ["Fase 3", "a semana de cada um"],
};

let ctxCache: JogoCtx | null = null;
function jogoCtx(): JogoCtx {
  if (!ctxCache) {
    const por = turmasPorCodigo(turmas);
    ctxCache = {
      motor: montarContexto(estruturas, componentes, por, { docentes, porTurma: docentesDaTurma, media: docentesConsulta.media }),
      lim: limitesDoSemestre([...por.values()].flat()),
      semestre: turmasConsulta.semestre,
      nomeEstrutura: (id) => estruturas[id as keyof typeof estruturas]?.nome ?? id,
      chances,
    };
  }
  return ctxCache;
}

/** O perfil como está nas duas stores. O teto de horas em número e as sugestões dependem do motor e entram depois. */
const perfilSalvo = (p: PartyState, g: GradeState): Omit<PerfilParty, "chMax"> => ({ apelido: limparApelido(p.apelido) || "Eu", estrutura: g.estrutura, marcas: g.marcas, bloqueios: p.bloqueios, contarCursando: g.contarCursando, professores: g.professores, ajustes: p.ajustes });

/** O meu perfil agora, para entrar numa party (lido das stores, porque o do render pode estar velho num callback). */
function meuPerfil(): { perfil: PerfilParty; avatar: AvatarT } {
  const p = lerParty();
  const salvo = perfilSalvo(p, lerGradeSalva());
  return { perfil: { ...salvo, chMax: tetoDeHoras(jogoCtx().motor, salvo, p.chMax) }, avatar: p.avatar };
}

/** O que o navegador calcula na fase 1: o teto de horas em número, se ele é o automático, e as optativas a sugerir. */
interface Conta {
  chMax: number;
  auto: boolean;
  sugestoes: Sugestao[];
}

export function PartyJogo() {
  const grade = useGrade();
  const party = useParty();
  const [tela, setTela] = useState<TelaLocal>({ k: "titulo" });
  const [rede, setRede] = useState<Rede>("p2p");
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [vitrine, setVitrine] = useState<Vitrine | null>(null);
  const [abrindo, setAbrindo] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [montado, setMontado] = useState(false);
  const [avisos, setAvisos] = useState<{ id: number; texto: string; cor?: number }[]>([]);
  const visao = useVisao(sessao);
  const vVitrine = useVitrine(vitrine);
  const estado = visao?.estado ?? null;
  const idAviso = useRef(0);

  const avisar = useCallback((texto: string, cor?: number) => {
    const id = ++idAviso.current;
    setAvisos((a) => [...a.slice(-2), { id, texto, cor }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 2600);
  }, []);

  // ------------------------------------------------ lobby

  // refs para os callbacks e para a limpeza ao sair da página (no StrictMode do dev o efeito roda duas vezes)
  const sessaoRef = useRef<Sessao | null>(null);
  sessaoRef.current = sessao;
  const vitrineRef = useRef<Vitrine | null>(null);
  const abrindoVitrine = useRef(false);

  const abrirLobby = useCallback(
    (r: Rede) => {
      setTela({ k: "lobby" });
      if (vitrineRef.current || abrindoVitrine.current) return;
      abrindoVitrine.current = true;
      // se a página acabou de sair da sala do lobby (fechou uma party), a Trystero pode ainda não ter liberado: tenta de novo
      const tentar = (n: number): Promise<Vitrine> => abrirVitrine(r).catch((e) => (n > 0 ? new Promise((ok) => setTimeout(ok, 700)).then(() => tentar(n - 1)) : Promise.reject(e)));
      tentar(2)
        .then((v) => {
          vitrineRef.current = v;
          setVitrine(v);
        })
        .catch(() => avisar("Não deu para conectar ao lobby."))
        .finally(() => (abrindoVitrine.current = false));
    },
    [avisar],
  );

  useEffect(
    () => () => {
      vitrineRef.current?.fechar();
      sessaoRef.current?.sair();
    },
    [],
  );

  // ------------------------------------------------ convite no endereço

  useEffect(() => {
    const r: Rede = new URLSearchParams(location.search).get("rede") === "local" ? "local" : "p2p";
    setRede(r);
    const doHash = () => {
      const c = lerConvite(decodeURIComponent(location.hash.slice(1)));
      if (!c) return;
      history.replaceState(null, "", location.pathname + location.search);
      setTela({ k: "convite", ...c });
    };
    doHash();
    // respostas de outro semestre falam de turmas que não existem mais: ficam só os limites
    const st = lerParty();
    if (st.semestre && st.semestre !== turmasConsulta.semestre) setParty({ ajustes: semRespostas(st.ajustes), semestre: turmasConsulta.semestre });
    setMontado(true);
    window.addEventListener("hashchange", doHash);
    return () => window.removeEventListener("hashchange", doHash);
  }, []);

  // ------------------------------------------------ entrar e criar

  // A Trystero não religa quem sai de uma sala e volta a ela na mesma página: os outros não o veem mais.
  // Na segunda vez a página se recarrega e entra sozinha (a senha não é guardada: se houver, a pessoa digita de novo).
  const jaEntrei = useRef(new Set<string>());
  const entrar = useCallback(
    async (sala: string, host: string, senha: string) => {
      setTela({ k: "entrando" });
      if (jaEntrei.current.has(sala)) {
        guardarVolta({ sala, host, comSenha: !!senha });
        location.reload();
        return;
      }
      jaEntrei.current.add(sala);
      setPronto(false);
      try {
        const s = await entrarParty({ rede, sala, host, senha, eu: meuPerfil() });
        sessaoRef.current = s;
        setSessao(s);
      } catch {
        setTela({ k: "fim", motivo: "Não deu para abrir a conexão com a party." });
      }
    },
    [rede],
  );

  // depois da recarga, termina a volta que a pessoa já tinha pedido
  useEffect(() => {
    if (!montado) return;
    const v = pegarVolta();
    if (!v) return;
    if (v.comSenha) setTela({ k: "convite", ...v });
    else void entrar(v.sala, v.host, "");
  }, [montado, entrar]);

  const criar = useCallback(
    async (c: ConfigCriar) => {
      setAbrindo(true);
      try {
        // a party anuncia pela sala do lobby que a vitrine já abriu (a página fica no lobby enquanto estiver aberta)
        const s = await criarParty({ rede, nome: c.nome, emoji: c.emoji, publica: c.publica, senha: c.senha, eu: meuPerfil(), jogo: jogoCtx(), lobby: vitrineRef.current?.sala });
        setPronto(false);
        sessaoRef.current = s;
        setSessao(s);
      } catch {
        avisar("Não deu para abrir a party.");
        abrirLobby(rede);
      } finally {
        setAbrindo(false);
      }
    },
    [rede, avisar, abrirLobby],
  );

  const voltarLobby = useCallback(async () => {
    const s = sessao;
    sessaoRef.current = null;
    setSessao(null);
    setPronto(false);
    setTela({ k: "lobby" });
    await s?.sair();
    abrirLobby(rede);
  }, [sessao, abrirLobby, rede]);

  // sair da página no meio da party: o navegador pergunta antes (para o host, sair fecha a party de todos)
  useEffect(() => {
    if (!sessao || visao?.status !== "dentro") return;
    const f = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [sessao, visao?.status]);

  // ------------------------------------------------ quem entrou e saiu

  const conhecidos = useRef<Map<string, { apelido: string; c: number }> | null>(null);
  useEffect(() => {
    if (!estado) {
      conhecidos.current = null;
      return;
    }
    const agora = new Map(estado.jogadores.map((j) => [j.id, { apelido: j.apelido, c: j.avatar.c }]));
    const antes = conhecidos.current;
    if (antes) {
      for (const [id, j] of agora) if (!antes.has(id) && id !== sessao?.meuId) avisar(`${j.apelido} entrou!`, j.c);
      for (const [id, j] of antes) if (!agora.has(id)) avisar(`${j.apelido} saiu`, j.c);
    }
    conhecidos.current = agora;
  }, [estado, sessao, avisar]);

  // ------------------------------------------------ fase 1: o que a pessoa muda vai para a store, e o perfil para o host

  const mudarHorario = useCallback((p: Partial<Pick<PartyState, "bloqueios" | "chMax" | "ajustes">>) => {
    const { sugeridas: _s, ...ajustes } = p.ajustes ?? {}; // as sugestões são conta de agora, não escolha dela
    setParty({ ...p, ...(p.ajustes ? { ajustes } : {}), semestre: turmasConsulta.semestre });
  }, []);

  const fase1 = !!sessao && estado?.fase === "horarios";
  const meuApelido = estado?.jogadores.find((j) => j.id === sessao?.meuId)?.apelido ?? "";
  const chancesDaParty = fase1 ? estado!.chances : undefined;
  const salvo = useMemo(() => ({ ...perfilSalvo(party, grade), ...(meuApelido ? { apelido: meuApelido } : {}) }), [party, grade, meuApelido]);
  // das chances, as sugestões só olham quem deve pagar o quê: com a lista inteira, cada número que muda refaria a conta
  const devem = useMemo(() => JSON.stringify((chancesDaParty ?? []).map((c) => [c.a, c.m.filter((m) => m[1] >= CHANCE_ALTA).map((m) => m[0])])), [chancesDaParty]);
  const [conta, setConta] = useState<Conta | null>(null);
  useEffect(() => {
    if (!fase1) return setConta(null);
    // só depois que a pessoa para de pintar: a conta olha todas as turmas da estrutura
    const t = setTimeout(() => {
      const { motor } = jogoCtx();
      const chMax = tetoDeHoras(motor, salvo, party.chMax);
      const sabe = contextoDasLinhas(grade.linhas, Object.values(estruturas), estruturas[salvo.estrutura]);
      const nova = { chMax, auto: !party.chMax, sugestoes: sugerirOptativas(motor, { ...salvo, chMax }, sabe, chancesDaParty) };
      setConta((v) => (JSON.stringify(v) === JSON.stringify(nova) ? v : nova));
    }, 150);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase1, salvo, party.chMax, grade.linhas, devem]);
  const perfil = useMemo((): PerfilParty | null => {
    if (!fase1) return null;
    const sugeridas = conta?.sugestoes.map((s) => s.code) ?? [];
    // as horas escolhidas valem na hora; o automático, que pode depender do mínimo de matérias, vem da conta
    const chMax = !party.chMax && conta?.auto ? conta.chMax : tetoDeHoras(jogoCtx().motor, { ...salvo, ajustes: {} }, party.chMax);
    return { ...salvo, chMax, ajustes: { ...salvo.ajustes, ...(sugeridas.length ? { sugeridas } : {}) } };
  }, [fase1, salvo, party.chMax, conta]);

  // o host recebe o perfil quando ele muda, e o Pronto na hora
  const enviado = useRef<{ sessao: Sessao; texto: string; pronto: boolean } | null>(null);
  useEffect(() => {
    if (!sessao || !perfil || !conta) return;
    const texto = JSON.stringify([perfil, pronto]);
    const antes = enviado.current?.sessao === sessao ? enviado.current : null;
    if (antes?.texto === texto) return;
    const t = setTimeout(
      () => {
        enviado.current = { sessao, texto, pronto };
        sessao.livre(perfil.bloqueios, perfil.chMax, pronto, perfil.ajustes, perfil.professores);
      },
      antes?.pronto === pronto ? 250 : 0,
    );
    return () => clearTimeout(t);
  }, [sessao, perfil, conta, pronto]);

  // ------------------------------------------------ o que mostrar

  const marcadas = Object.values(grade.marcas);
  const resumo: ResumoGrade = {
    estrutura: estruturas[grade.estrutura]?.nome ?? grade.estrutura,
    pagas: marcadas.filter((m) => m === "feita").length,
    pagando: marcadas.filter((m) => m === "cursando").length,
    quero: marcadas.filter((m) => m === "quero").length,
    professores: grade.professores?.length ?? 0,
  };
  const perfilVisivel = { apelido: party.apelido, avatar: party.avatar };
  const mudarPerfil = (p: { apelido?: string; avatar?: AvatarT }) => setParty(p);
  const terminal = visao && (visao.status === "fim" || visao.status === "recusado" || visao.status === "perdido");
  const link = sessao && montado ? `${location.origin}${BASE}/grade/party${rede === "local" ? "?rede=local" : ""}#${sessao.convite}` : "";
  const naParty = !!(sessao && estado && !terminal);

  let cena: React.ReactNode;
  if (sessao && terminal) cena = <TelaFim key="fim" motivo={visao!.motivo} aoVoltar={voltarLobby} />;
  else if (sessao && !estado) cena = <TelaEntrando key="entrando" texto="Procurando a party…" aoCancelar={voltarLobby} />;
  else if (sessao && estado) {
    const comum = { estado, meuId: sessao.meuId, souHost: sessao.souHost, aoSair: voltarLobby };
    if (estado.fase === "sala") cena = <TelaSala key="sala" {...comum} link={link} aoComecar={() => sessao.comecar?.()} aoExpulsar={(id) => sessao.expulsar?.(id)} />;
    else if (perfil)
      cena = <TelaHorarios key="horarios" {...comum} motor={jogoCtx().motor} lim={jogoCtx().lim} perfil={perfil} horas={{ escolhido: party.chMax, sigaa: estruturas[grade.estrutura].chMaxPeriodo }} sugestoes={conta?.sugestoes ?? null} pronto={pronto} aoMudar={mudarHorario} aoPronto={setPronto} aoRodar={() => sessao.rodar?.()} />;
    else if (estado.fase === "votacao") cena = <TelaVotacao key="votacao" {...comum} aoVotar={(n, sim) => sessao.votar(n, sim)} aoPular={() => sessao.pular?.()} aoVerSemana={() => sessao.verSemana?.()} />;
    else cena = <TelaSemana key="semana" {...comum} />;
  } else if (tela.k === "titulo") cena = <TelaTitulo key="titulo" semestre={turmasConsulta.semestre} aoEntrar={() => abrirLobby(rede)} />;
  else if (tela.k === "lobby")
    cena = (
      <TelaLobby
        key="lobby"
        perfil={perfilVisivel}
        resumo={resumo}
        vitrine={vVitrine}
        aoMudarPerfil={mudarPerfil}
        aoCriar={() => setTela({ k: "criar" })}
        aoEntrar={(a: Anuncio, senha) => entrar(a.sala, a.host, senha)}
        aoConvite={(texto) => {
          const c = lerConvite(decodeURIComponent(texto));
          if (!c) return false;
          if (c.comSenha) setTela({ k: "convite", ...c });
          else entrar(c.sala, c.host, "");
          return true;
        }}
      />
    );
  else if (tela.k === "criar") cena = <TelaCriar key="criar" apelido={party.apelido} abrindo={abrindo} aoAbrir={criar} aoVoltar={() => abrirLobby(rede)} />;
  else if (tela.k === "convite") {
    const c = tela;
    cena = <TelaConvite key="convite" comSenha={c.comSenha} perfil={perfilVisivel} resumo={resumo} aoMudarPerfil={mudarPerfil} aoEntrar={(senha) => entrar(c.sala, c.host, senha)} aoVoltar={() => abrirLobby(rede)} />;
  } else if (tela.k === "entrando") cena = <TelaEntrando key="entrando" texto="Procurando a party…" aoCancelar={voltarLobby} />;
  else cena = <TelaFim key="fim" motivo={tela.motivo} aoVoltar={voltarLobby} />;

  const [letreiro, sub] = estado ? LETREIROS[estado.fase] : ["", ""];
  return (
    <MotionConfig reducedMotion="user">
      <Palco>
        <div data-party-pronta={montado || undefined} data-rede={rede} data-host={sessao?.souHost || undefined}>
          <AnimatePresence mode="wait">{cena}</AnimatePresence>
        </div>
        {naParty && estado && !(estado.fase === "sala" && sessao!.souHost) && (
          <Letreiro chave={`${estado.sala}-${estado.fase}`} texto={letreiro} sub={estado.fase === "sala" ? estado.nome : sub} ms={estado.fase === "sala" ? 2200 : 1500}>
            {estado.fase === "sala" && <JaNaParty jogadores={estado.jogadores} meuId={sessao!.meuId} />}
          </Letreiro>
        )}
        {naParty && <ReacoesFlutuantes reacoes={visao!.reacoes} />}
        <Avisos avisos={avisos} />
        {naParty && visao?.erroRede && <p className="absolute inset-x-0 bottom-20 z-30 text-center text-xs text-[#ff7a6b]">Rede: {visao.erroRede}</p>}
      </Palco>
      {naParty && <BarraReacoes reacoes={REACOES} aoReagir={(e) => sessao!.reagir(e)} />}
    </MotionConfig>
  );
}
