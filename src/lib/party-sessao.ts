// O jogo da party em cima da rede (party-rede.ts): o host, o convidado e a vitrine do lobby.
// Sem React: as telas assinam a sessão (assinar/get) e chamam os métodos. O `npm test` roda uma party inteira
// com a rede local, no node.
//
// Host: guarda os perfis completos (marcas, horários) de quem entrou, roda o motor e manda para todos só o estado
// público (apelido, avatar, quantas pagas, a chance de pagar cada matéria, votos, a semana final). As marcas de cada um
// não saem do host.
// Convidado: manda o próprio perfil para o host, e só aceita estado, recusa e fim vindos do id do host que veio
// no convite (no p2p esse id é a chave da conexão, verificada pela Trystero: ninguém se passa pelo host).
// Host fechou ou caiu = a party acabou para todos; não há troca de host.
import { blocosParaCodigo, type Contexto, type PerfilParty, type ResultadoParty } from "./party.ts";
import type { Ajustes } from "./party-ajustes.ts";
import { chancesDe, type ChanceMateria, type ModeloChances } from "./party-chances.ts";
import { codificarPerfil, decodificarPerfil } from "./party-link.ts";
import { lerCodigo } from "./horario.ts";
import {
  aplicarVotos,
  apelidoLivre,
  chaveTurma,
  LIMITE_JOGADORES,
  lerMsgCliente,
  lerMsgHost,
  lerMsgLobby,
  lerReacao,
  limparTexto,
  listarPactos,
  MAX_PROPOSTAS,
  NOME_MAX,
  PROTO,
  proximaProposta,
  resolverVotos,
  rodarMotor,
  semanaPublica,
  TODAS_AULAS,
  type Anuncio,
  type Avatar,
  type EstadoPub,
  type Fase,
  type Pactos,
  type PropostaPub,
  type SemanaPub,
  type Vetos,
} from "./party-jogo.ts";
import { abrirSala, novoId, SALA_LOBBY, type Rede, type Sala } from "./party-rede.ts";

export type Status = "conectando" | "dentro" | "recusado" | "fim" | "perdido";

export interface Reacao {
  id: number;
  e: string;
  de: string; // apelido
  c: number; // cor
}

export interface Visao {
  status: Status;
  motivo: string;
  estado: EstadoPub | null;
  reacoes: Reacao[];
  erroRede: string | null;
}

export interface Eu {
  perfil: PerfilParty;
  avatar: Avatar;
}

export interface JogoCtx {
  motor: Contexto;
  lim: { inicio: string; fim: string } | null;
  semestre: string;
  nomeEstrutura: (id: string) => string;
  chances?: ModeloChances; // sem ele, a fase 1 não mostra onde a galera deve estar
}

export interface Sessao {
  readonly souHost: boolean;
  readonly meuId: string;
  readonly convite: string; // texto do convite: entrar=<sala>.<host>[.s]
  get(): Visao;
  assinar(fn: () => void): () => void;
  livre(bloqueios: string[], chMax: number, pronto: boolean, ajustes?: Ajustes, professores?: string[]): void;
  votar(n: number, sim: boolean): void;
  reagir(e: string): void;
  /** Sai (o host fecha a party de todos). Resolve quando as salas foram deixadas. */
  sair(): Promise<void>;
  // só o host
  comecar?(): void;
  rodar?(): void;
  pular?(): void;
  verSemana?(): void;
  expulsar?(id: string): void;
}

let idReacao = 0;

/**
 * Freio por pessoa para o que chega da rede: cada uma pode mandar 40 mensagens de uma vez e mais 10 por segundo. Um
 * jogador de verdade manda um punhado por minuto; sem o freio, quem mandasse mil por segundo faria o host refazer e
 * reenviar o estado para todos a cada uma.
 */
export class Freio {
  private baldes = new Map<string, { n: number; t: number }>();
  passa(de: string, agora = Date.now()): boolean {
    const b = this.baldes.get(de) ?? { n: 40, t: agora };
    b.n = Math.min(40, b.n + ((agora - b.t) / 1000) * 10);
    b.t = agora;
    this.baldes.set(de, b);
    if (b.n < 1) return false;
    b.n--;
    return true;
  }
  esquece(de: string) {
    this.baldes.delete(de);
  }
}

abstract class Base {
  protected ouvintes = new Set<() => void>();
  protected visao: Visao = { status: "conectando", motivo: "", estado: null, reacoes: [], erroRede: null };
  get() {
    return this.visao;
  }
  assinar(fn: () => void) {
    this.ouvintes.add(fn);
    return () => {
      this.ouvintes.delete(fn);
    };
  }
  protected mudar(patch: Partial<Visao>) {
    this.visao = { ...this.visao, ...patch };
    for (const f of [...this.ouvintes]) f();
  }
  protected guardarReacao(e: string, de: string, c: number) {
    // só as últimas 24: as telas animam as novas e esquecem
    this.mudar({ reacoes: [...this.visao.reacoes.slice(-23), { id: ++idReacao, e, de, c }] });
  }
}

const livresDe = (bloqueios: string[]) => {
  const b = new Set(bloqueios);
  return TODAS_AULAS.filter((x) => !b.has(x)).length;
};

// ---------------------------------------------------------------- host

interface Jogador {
  id: string;
  apelido: string;
  avatar: Avatar;
  perfil: PerfilParty;
  pronto: boolean;
}

export interface OpcoesHost {
  rede: Rede;
  nome: string;
  emoji: string;
  publica: boolean;
  senha: string;
  eu: Eu;
  jogo: JogoCtx;
  /** Quanto tempo o resultado de cada votação fica na tela antes da próxima proposta. */
  pausaResultadoMs?: number;
  /** Quanto tempo o host espera para rodar o motor (para a tela mostrar "pensando"). */
  pausaMotorMs?: number;
  /**
   * Sala do lobby já aberta pela vitrine desta página. A party anuncia nela e não sai dela no fim: a Trystero não
   * deixa a página entrar duas vezes na mesma sala, e quem sai e volta logo não é reconectado pelos outros.
   */
  lobby?: Sala;
}

export class SessaoHost extends Base implements Sessao {
  readonly souHost = true;
  readonly meuId: string;
  readonly convite: string;
  private jogadores = new Map<string, Jogador>();
  private conhecidos = new Set<string>(); // apelidos de quem já entrou (quem cair pode voltar no meio do jogo)
  private banidos = new Set<string>();
  private freio = new Freio();
  private fase: Fase = "sala";
  private pactos: Pactos = new Map();
  private vetos: Vetos = new Map();
  private decididas = new Set<string>();
  private nomesTurma = new Map<string, { name: string; horario: string }>();
  private passes: { apelido: string; name: string }[] = [];
  private proposta: PropostaPub | null = null;
  private semana: SemanaPub | null = null;
  private pensando = false;
  private chances = new Map<string, { chave: string; m: ChanceMateria[] }>(); // id do jogador → de que perfil saiu, e as chances
  private calculo?: ReturnType<typeof setTimeout>;
  private ver = 0;
  private seq = 0;
  private agendado = false;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private pulso: ReturnType<typeof setInterval>;
  private anuncio?: ReturnType<typeof setInterval>;
  private fechada = false;
  private donoDoLobby: boolean;
  private desligar: (() => void)[] = [];
  readonly nome: string;

  private sala: Sala;
  readonly salaId: string;
  private o: OpcoesHost;
  private lobby: Sala | null;

  constructor(sala: Sala, salaId: string, o: OpcoesHost, lobby: Sala | null) {
    super();
    this.sala = sala;
    this.salaId = salaId;
    this.o = o;
    this.lobby = lobby;
    this.donoDoLobby = !o.lobby;
    this.meuId = sala.meuId;
    this.nome = limparTexto(o.nome, NOME_MAX) || "Party";
    this.convite = `entrar=${salaId}.${sala.meuId}${o.senha ? ".s" : ""}`;
    this.jogadores.set(this.meuId, { id: this.meuId, apelido: o.eu.perfil.apelido, avatar: o.eu.avatar, perfil: o.eu.perfil, pronto: false });
    this.conhecidos.add(o.eu.perfil.apelido);
    sala.aoReceber((m, de) => this.receber(m, de));
    sala.aoSair((id) => this.saiu(id));
    sala.aoErro((e) => this.mudar({ erroRede: e }));
    this.pulso = setInterval(() => this.paraTodos({ t: "pulso" }), 4000);
    if (lobby) {
      this.desligar.push(lobby.aoEntrar((id) => this.anunciar(id)));
      this.anuncio = setInterval(() => this.anunciar(), 8000);
    }
    this.visao = { ...this.visao, status: "dentro" };
    this.transmitir();
  }

  // ------------------------------------------------ rede

  private paraTodos(m: unknown) {
    for (const id of this.jogadores.keys()) if (id !== this.meuId) this.sala.enviar(m, id);
  }

  private anunciar(para?: string) {
    if (!this.lobby || this.fechada) return;
    const a: Anuncio = { v: PROTO, sala: this.salaId, host: this.meuId, nome: this.nome, emoji: this.o.emoji, comSenha: !!this.o.senha, jogadores: this.jogadores.size, fase: this.fase, seq: ++this.seq };
    this.lobby.enviar({ t: "anuncio", a }, para);
  }

  /** Junta as mudanças do mesmo instante num estado só e manda para todos. */
  private transmitir() {
    if (this.agendado) return;
    this.agendado = true;
    queueMicrotask(() => {
      this.agendado = false;
      if (this.fechada) return;
      const s = this.publico();
      this.paraTodos({ t: "estado", s });
      this.mudar({ estado: s });
    });
  }

  private publico(): EstadoPub {
    return {
      v: PROTO,
      ver: ++this.ver,
      sala: this.salaId,
      nome: this.nome,
      emoji: this.o.emoji,
      publica: this.o.publica,
      comSenha: !!this.o.senha,
      semestre: this.o.jogo.semestre,
      fase: this.fase,
      hostId: this.meuId,
      jogadores: [...this.jogadores.values()].map((j) => ({
        id: j.id,
        apelido: j.apelido,
        avatar: j.avatar,
        estrutura: this.o.jogo.nomeEstrutura(j.perfil.estrutura),
        pagas: Object.values(j.perfil.marcas).filter((m) => m === "feita").length,
        host: j.id === this.meuId,
        pronto: j.pronto,
        livres: livresDe(j.perfil.bloqueios),
        chMax: j.perfil.chMax,
      })),
      pensando: this.pensando,
      proposta: this.proposta,
      pactos: listarPactos(this.pactos, this.nomesTurma),
      passes: this.passes,
      semana: this.semana,
      ...(this.fase === "horarios" && this.o.jogo.chances ? { chances: [...this.jogadores.values()].flatMap((j) => (this.chances.has(j.id) ? [{ a: j.apelido, m: this.chances.get(j.id)!.m }] : [])) } : {}),
    };
  }

  /** Refaz as chances de quem mudou de perfil, uma pessoa por vez para a tela do host não travar, e manda no fim. */
  private estimar(espera = 400) {
    const modelo = this.o.jogo.chances;
    if (!modelo) return;
    clearTimeout(this.calculo);
    let mudou = false;
    const proximo = () => {
      if (this.fechada || this.fase !== "horarios" || this.jogadores.size < 2) return; // sozinho, não há quem procurar
      for (const j of this.jogadores.values()) {
        const chave = JSON.stringify(j.perfil);
        if (this.chances.get(j.id)?.chave === chave) continue;
        this.chances.set(j.id, { chave, m: chancesDe(this.o.jogo.motor, modelo, j.perfil) });
        mudou = true;
        this.calculo = setTimeout(proximo, 0);
        return;
      }
      if (mudou) this.transmitir();
    };
    this.calculo = setTimeout(proximo, espera);
  }

  private receber(m: unknown, de: string) {
    if (this.fechada || this.banidos.has(de) || !this.freio.passa(de)) return;
    const r = lerReacao(m);
    if (r) {
      const j = this.jogadores.get(de);
      if (j) this.guardarReacao(r.e, j.apelido, j.avatar.c);
      return;
    }
    const msg = lerMsgCliente(m);
    if (!msg) return;
    if (msg.t === "entrar") return void this.entrar(de, msg.perfil, msg.avatar, msg.v);
    const j = this.jogadores.get(de);
    if (!j) return;
    if (msg.t === "livre") {
      if (this.fase !== "sala" && this.fase !== "horarios") return;
      j.perfil = { ...j.perfil, bloqueios: msg.b.split(" ").filter(Boolean).flatMap(lerCodigo), chMax: msg.h, ...(msg.j ? { ajustes: msg.j } : {}), ...(msg.p ? { professores: msg.p } : {}) };
      j.pronto = msg.pronto;
      this.transmitir();
      this.estimar();
    } else if (msg.t === "voto") this.registrarVoto(j.apelido, msg.n, msg.sim);
  }

  private async entrar(id: string, codigo: string, avatar: Avatar, v: number) {
    const recusar = (motivo: string) => this.sala.enviar({ t: "recusado", motivo }, id);
    if (v !== PROTO) return recusar("Versão diferente do site: recarregue a página.");
    const lido = await decodificarPerfil(codigo);
    if (this.fechada) return;
    if (!lido.ok) return recusar(`Seu perfil não deu para ler: ${lido.erro}.`);
    const ja = this.jogadores.get(id);
    if (ja) {
      // mandou de novo (reconexão da mesma aba): só atualiza
      ja.avatar = avatar;
      this.transmitir();
      return;
    }
    const volta = this.conhecidos.has(lido.perfil.apelido) && ![...this.jogadores.values()].some((j) => j.apelido === lido.perfil.apelido);
    if (this.fase !== "sala" && this.fase !== "horarios" && !volta) return recusar("A party já começou a votação. Peça para o host abrir outra.");
    if (this.jogadores.size >= LIMITE_JOGADORES) return recusar(`A party está cheia (${LIMITE_JOGADORES} pessoas): com mais gente o motor fica lento demais num celular.`);
    const apelido = volta ? lido.perfil.apelido : apelidoLivre(lido.perfil.apelido, [...this.jogadores.values()].map((j) => j.apelido));
    this.jogadores.set(id, { id, apelido, avatar, perfil: { ...lido.perfil, apelido }, pronto: false });
    this.conhecidos.add(apelido);
    this.transmitir();
    this.estimar();
    this.anunciar();
  }

  private saiu(id: string) {
    this.freio.esquece(id);
    const j = this.jogadores.get(id);
    if (!j || id === this.meuId) return;
    this.jogadores.delete(id);
    this.chances.delete(id);
    // os pactos e vetos ficam guardados pelo apelido: se a pessoa voltar, continua de onde parou
    if (this.proposta && !this.proposta.fim && this.proposta.quem.includes(j.apelido)) {
      this.proposta = { ...this.proposta, quem: this.proposta.quem.filter((a) => a !== j.apelido) };
      this.talvezFechar();
    }
    this.transmitir();
    this.anunciar();
  }

  avisarErro(e: string) {
    this.mudar({ erroRede: e });
  }

  // ------------------------------------------------ jogo

  livre(bloqueios: string[], chMax: number, pronto: boolean, ajustes?: Ajustes, professores?: string[]) {
    const eu = this.jogadores.get(this.meuId)!;
    eu.perfil = { ...eu.perfil, bloqueios: [...new Set(bloqueios)], chMax, ...(ajustes ? { ajustes } : {}), ...(professores ? { professores } : {}) };
    eu.pronto = pronto;
    this.transmitir();
    this.estimar();
  }

  votar(n: number, sim: boolean) {
    this.registrarVoto(this.jogadores.get(this.meuId)!.apelido, n, sim);
  }

  reagir(e: string) {
    const eu = this.jogadores.get(this.meuId)!;
    this.paraTodos({ t: "reacao", e });
    this.guardarReacao(e, eu.apelido, eu.avatar.c);
  }

  comecar() {
    if (this.fase !== "sala") return;
    this.fase = "horarios";
    this.transmitir();
    this.estimar(0);
    this.anunciar();
  }

  /** Fecha os horários e começa a votação. Quem não marcou Pronto entra com o que já tinha pintado. */
  rodar() {
    if (this.fase !== "horarios") return;
    this.fase = "votacao";
    this.anunciar();
    this.proximaRodada();
  }

  pular() {
    if (this.fase !== "votacao" || !this.proposta || this.proposta.fim) return;
    this.fecharVotacao();
  }

  verSemana() {
    if (this.fase !== "votacao") return;
    for (const t of this.timers) clearTimeout(t);
    this.calcular((r) => this.irParaSemana(r));
  }

  expulsar(id: string) {
    if (id === this.meuId || !this.jogadores.has(id)) return;
    this.sala.enviar({ t: "fim", motivo: "O host tirou você da party." }, id);
    this.banidos.add(id);
    this.saiu(id);
  }

  private registrarVoto(apelido: string, n: number, sim: boolean) {
    const p = this.proposta;
    if (this.fase !== "votacao" || !p || p.n !== n || p.fim || !p.quem.includes(apelido) || Object.hasOwn(p.votos, apelido)) return;
    this.proposta = { ...p, votos: { ...p.votos, [apelido]: sim } };
    this.talvezFechar();
    this.transmitir();
  }

  private talvezFechar() {
    const p = this.proposta;
    // hasOwn, e não `in`: um apelido como "constructor" contaria como voto dado
    if (p && !p.fim && p.quem.every((a) => Object.hasOwn(p.votos, a))) this.fecharVotacao();
  }

  private fecharVotacao() {
    const p = this.proposta!;
    const fim = resolverVotos(p);
    const r = aplicarVotos(p, fim, this.pactos, this.vetos);
    this.pactos = r.pactos;
    this.vetos = r.vetos;
    this.decididas.add(chaveTurma(p));
    this.nomesTurma.set(chaveTurma(p), { name: p.name, horario: p.horario });
    for (const a of fim.nao) this.passes.push({ apelido: a, name: p.name });
    this.proposta = { ...p, fim };
    this.transmitir();
    // o resultado fica um tempo na tela (é o momento do jogo), depois vem a próxima
    this.timers.push(setTimeout(() => this.proximaRodada(), this.o.pausaResultadoMs ?? 2800));
  }

  private calcular(depois: (r: ResultadoParty) => void) {
    this.pensando = true;
    this.transmitir();
    this.timers.push(
      setTimeout(() => {
        if (this.fechada) return;
        const r = rodarMotor(this.o.jogo.motor, [...this.jogadores.values()].map((j) => j.perfil), this.pactos, this.vetos);
        this.pensando = false;
        depois(r);
        this.transmitir();
      }, this.o.pausaMotorMs ?? 60),
    );
  }

  private proximaRodada() {
    if (this.fase !== "votacao") return;
    this.calcular((r) => {
      const n = (this.proposta?.n ?? 0) + 1;
      const prox = n > MAX_PROPOSTAS ? null : proximaProposta(r, this.decididas, this.pactos, n, this.o.jogo.lim);
      if (!prox) return this.irParaSemana(r);
      this.proposta = prox;
      // ninguém para votar (todos já têm pacto): conta como fechada
      this.talvezFechar();
    });
  }

  private irParaSemana(r: ResultadoParty) {
    this.fase = "semana";
    this.semana = semanaPublica(r, [...this.jogadores.values()].map((j) => j.perfil), this.o.jogo.lim);
    this.anunciar();
  }

  async sair() {
    if (this.fechada) return;
    this.paraTodos({ t: "fim", motivo: "O host fechou a party." });
    this.fechada = true;
    for (const t of this.timers) clearTimeout(t);
    clearTimeout(this.calculo);
    clearInterval(this.pulso);
    if (this.anuncio) clearInterval(this.anuncio);
    this.lobby?.enviar({ t: "retirar", sala: this.salaId });
    this.mudar({ status: "fim", motivo: "Você fechou a party." });
    // dá tempo das últimas mensagens saírem antes de fechar as conexões
    for (const f of this.desligar) f();
    await new Promise((r) => setTimeout(r, 300));
    await Promise.all([this.sala.sair(), this.donoDoLobby ? this.lobby?.sair() : undefined]);
  }
}

export async function criarParty(o: OpcoesHost): Promise<SessaoHost> {
  const salaId = novoId();
  const sala = await abrirSala(o.rede, salaId, o.senha);
  let erroLobby = "";
  const lobby = !o.publica
    ? null
    : (o.lobby ??
      (await abrirSala(o.rede, SALA_LOBBY).catch((e) => {
        erroLobby = `a party não apareceu no lobby (${e instanceof Error ? e.message : e}); mande o convite`;
        return null;
      })));
  const h = new SessaoHost(sala, salaId, o, lobby);
  if (erroLobby) h.avisarErro(erroLobby);
  return h;
}

// ---------------------------------------------------------------- convidado

export interface OpcoesConvidado {
  rede: Rede;
  sala: string;
  host: string;
  senha: string;
  eu: Eu;
  /** Sem resposta do host nesse tempo, desiste. No p2p achar os pares pelos relays leva alguns segundos. */
  esperaMs?: number;
}

export class SessaoConvidado extends Base implements Sessao {
  readonly souHost = false;
  readonly meuId: string;
  readonly convite: string;
  private ultimo = Date.now();
  private vigia: ReturnType<typeof setInterval>;
  private fechada = false;

  private sala: Sala;
  private o: OpcoesConvidado;
  private codigo: string;

  constructor(sala: Sala, o: OpcoesConvidado, codigo: string) {
    super();
    this.sala = sala;
    this.o = o;
    this.codigo = codigo;
    this.meuId = sala.meuId;
    this.convite = `entrar=${o.sala}.${o.host}${o.senha ? ".s" : ""}`;
    const t0 = Date.now();
    sala.aoEntrar((id) => {
      if (id === o.host) this.sala.enviar({ t: "entrar", v: PROTO, perfil: this.codigo, avatar: o.eu.avatar }, o.host);
    });
    sala.aoSair((id) => {
      if (id === o.host) this.acabou("O host saiu: a party acabou.");
    });
    sala.aoErro((e) => this.mudar({ erroRede: e }));
    sala.aoReceber((m, de) => this.receber(m, de));
    this.vigia = setInterval(() => {
      const st = this.visao.status;
      if (st === "conectando" && Date.now() - t0 > (o.esperaMs ?? 25_000)) this.acabou("Não achei a party: o convite pode ser velho, a senha pode estar errada ou o host já fechou.", "perdido");
      else if (st === "dentro" && Date.now() - this.ultimo > 15_000) this.acabou("Perdemos o contato com o host: a party acabou.");
    }, 1000);
  }

  private freio = new Freio();

  private receber(m: unknown, de: string) {
    if (this.fechada) return;
    if (de === this.o.host) {
      const msg = lerMsgHost(m);
      if (!msg) return;
      this.ultimo = Date.now();
      if (msg.t === "estado") {
        // estado velho chegando atrasado não volta a tela
        if (this.visao.estado && msg.s.ver <= this.visao.estado.ver) return;
        this.mudar({ estado: msg.s, status: "dentro" });
      } else if (msg.t === "recusado") this.acabou(msg.motivo, "recusado");
      else if (msg.t === "fim") this.acabou(msg.motivo);
      return;
    }
    if (!this.freio.passa(de)) return;
    const r = lerReacao(m);
    const j = this.visao.estado?.jogadores.find((x) => x.id === de);
    if (r && j) this.guardarReacao(r.e, j.apelido, j.avatar.c);
  }

  private saindo: Promise<void> = Promise.resolve();

  private acabou(motivo: string, status: Status = "fim") {
    if (this.fechada) return;
    this.fechada = true;
    clearInterval(this.vigia);
    this.saindo = this.sala.sair();
    this.mudar({ status, motivo });
  }

  livre(bloqueios: string[], chMax: number, pronto: boolean, ajustes?: Ajustes, professores?: string[]) {
    this.sala.enviar({ t: "livre", b: blocosParaCodigo(bloqueios), h: chMax, pronto, ...(ajustes ? { j: ajustes } : {}), ...(professores ? { p: professores } : {}) }, this.o.host);
  }

  votar(n: number, sim: boolean) {
    this.sala.enviar({ t: "voto", n, sim }, this.o.host);
  }

  reagir(e: string) {
    this.sala.enviar({ t: "reacao", e });
    const eu = this.visao.estado?.jogadores.find((x) => x.id === this.meuId);
    if (eu) this.guardarReacao(e, eu.apelido, eu.avatar.c);
  }

  sair() {
    this.acabou("Você saiu da party.");
    return this.saindo;
  }
}

export async function entrarParty(o: OpcoesConvidado): Promise<SessaoConvidado> {
  const codigo = await codificarPerfil(o.eu.perfil);
  const sala = await abrirSala(o.rede, o.sala, o.senha);
  return new SessaoConvidado(sala, o, codigo);
}

// ---------------------------------------------------------------- vitrine do lobby

export interface VisaoVitrine {
  anuncios: (Anuncio & { idade: number })[];
  pessoas: number; // outros navegadores no lobby agora
  conectada: boolean;
  erro: string | null;
}

const TTL_ANUNCIO = 30_000;
// o lobby é aberto a qualquer um: sem teto, uma pessoa só encheria a lista de parties inventadas
const MAX_POR_PESSOA = 3;
const MAX_ANUNCIOS = 60;

export class Vitrine {
  private ads = new Map<string, { a: Anuncio; de: string; visto: number }>();
  private freio = new Freio();
  private ouvintes = new Set<() => void>();
  private visao: VisaoVitrine = { anuncios: [], pessoas: 0, conectada: false, erro: null };
  private limpeza: ReturnType<typeof setInterval>;
  /** A sala do lobby: a party aberta nesta página anuncia por ela (OpcoesHost.lobby). */
  readonly sala: Sala;

  constructor(sala: Sala) {
    this.sala = sala;
    sala.aoReceber((m, de) => {
      if (!this.freio.passa(de)) return;
      const msg = lerMsgLobby(m);
      if (!msg) return;
      if (msg.t === "anuncio") {
        const k = `${msg.a.sala}.${msg.a.host}`;
        const velho = this.ads.get(k);
        // quem anunciou primeiro é o dono do anúncio: outra pessoa não troca o nome nem o número de jogadores dele
        if (velho && (velho.de !== de || velho.a.seq >= msg.a.seq)) return;
        if (!velho && (this.ads.size >= MAX_ANUNCIOS || [...this.ads.values()].filter((v) => v.de === de).length >= MAX_POR_PESSOA)) return;
        this.ads.set(k, { a: msg.a, de, visto: Date.now() });
      } else {
        // só quem anunciou pode retirar
        for (const [k, v] of this.ads) if (v.a.sala === msg.sala && v.de === de) this.ads.delete(k);
      }
      this.atualizar();
    });
    sala.aoEntrar(() => {
      // alguém conectou: a rede funciona, o erro de antes não vale mais
      this.visao = { ...this.visao, erro: null };
      this.atualizar();
    });
    sala.aoSair((id) => {
      this.freio.esquece(id);
      for (const [k, v] of this.ads) if (v.de === id) this.ads.delete(k);
      this.atualizar();
    });
    sala.aoErro((e) => {
      this.visao = { ...this.visao, erro: e };
      this.emitir();
    });
    // anúncio sem renovação some depois de 30 s (o host fechou a aba sem avisar)
    this.limpeza = setInterval(() => this.atualizar(), 3000);
    this.atualizar();
  }

  private atualizar() {
    const agora = Date.now();
    for (const [k, v] of this.ads) if (agora - v.visto > TTL_ANUNCIO) this.ads.delete(k);
    const anuncios = [...this.ads.values()]
      .map((v) => ({ ...v.a, idade: agora - v.visto }))
      .sort((a, b) => Number(a.fase !== "sala") - Number(b.fase !== "sala") || b.jogadores - a.jogadores || a.nome.localeCompare(b.nome, "pt-BR"));
    this.visao = { ...this.visao, anuncios, pessoas: this.sala.pares().length, conectada: true };
    this.emitir();
  }

  private emitir() {
    for (const f of [...this.ouvintes]) f();
  }

  get() {
    return this.visao;
  }

  assinar(fn: () => void) {
    this.ouvintes.add(fn);
    return () => {
      this.ouvintes.delete(fn);
    };
  }

  fechar() {
    clearInterval(this.limpeza);
    return this.sala.sair();
  }
}

export async function abrirVitrine(rede: Rede): Promise<Vitrine> {
  return new Vitrine(await abrirSala(rede, SALA_LOBBY));
}
