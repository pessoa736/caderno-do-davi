// Rede da party: uma "sala" onde cada navegador manda mensagens JSON para os outros.
// Duas redes com a mesma interface, para o jogo não saber qual está usando:
//   p2p    Trystero (WebRTC). Os navegadores se acham por relays públicos do Nostr e depois conversam direto,
//          com criptografia de ponta a ponta. Com senha, a negociação é cifrada com ela: quem não sabe nem entra.
//   local  BroadcastChannel: abas do mesmo navegador. Serve para o `npm test`, o E2E e para testar sem internet
//          (`/grade/party?rede=local`).
// Sem React aqui: o jogo (party-sessao.ts) usa a sala, e as telas usam o jogo.

export type Rede = "p2p" | "local";

export interface Sala {
  readonly meuId: string;
  /** Manda para todos, ou só para `para`. */
  enviar(msg: unknown, para?: string): void;
  aoReceber(fn: (msg: unknown, de: string) => void): () => void;
  /** Chamado para quem já está na sala e para quem entrar depois. */
  aoEntrar(fn: (id: string) => void): () => void;
  aoSair(fn: (id: string) => void): () => void;
  aoErro(fn: (erro: string) => void): () => void;
  pares(): string[];
  /** Sai da sala. Espere antes de entrar de novo na mesma sala nesta página: a Trystero recusa sala repetida. */
  sair(): Promise<void>;
}

export const APP_ID = "caderno-grade-party-v1";
export const SALA_LOBBY = "lobby-v1";
const MAX_BYTES = 512 * 1024; // um estado da party com a semana de 10 pessoas fica bem abaixo disso

/** Id aleatório de 128 bits em base64url (22 caracteres): a sala da party, que também serve de convite. */
export function novoId(bytes = 16): string {
  const b = crypto.getRandomValues(new Uint8Array(bytes));
  let s = "";
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const ehIdSala = (s: unknown): s is string => typeof s === "string" && /^[A-Za-z0-9_-]{16,64}$/.test(s);

type Ouvintes<A extends unknown[]> = Set<(...a: A) => void>;
const emitir = <A extends unknown[]>(os: Ouvintes<A>, ...a: A) => {
  for (const f of [...os]) {
    try {
      f(...a);
    } catch (e) {
      console.error(e);
    }
  }
};

// ---------------------------------------------------------------- local (BroadcastChannel)

interface Quadro {
  k: "oi" | "oi2" | "msg" | "tchau" | "pulso";
  de: string;
  para?: string;
  dados?: unknown;
}

async function canalDe(salaId: string, senha: string): Promise<string> {
  // com senha diferente, cada um cai num canal diferente e ninguém se vê, como no p2p
  if (!senha) return `party:${salaId}`;
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salaId}\n${senha}`)));
  return `party:${salaId}:${[...h.slice(0, 8)].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

export async function abrirSalaLocal(salaId: string, senha = ""): Promise<Sala> {
  const meuId = novoId(9);
  const canal = new BroadcastChannel(await canalDe(salaId, senha));
  const vistos = new Map<string, number>(); // par → último sinal de vida
  const receber: Ouvintes<[unknown, string]> = new Set();
  const entrar: Ouvintes<[string]> = new Set();
  const sairOs: Ouvintes<[string]> = new Set();
  let fechada = false;
  const post = (q: Omit<Quadro, "de">) => {
    if (!fechada) canal.postMessage(JSON.parse(JSON.stringify({ ...q, de: meuId })));
  };
  const chegou = (id: string) => {
    const novo = !vistos.has(id);
    vistos.set(id, Date.now());
    if (novo) emitir(entrar, id);
  };
  const foi = (id: string) => {
    if (vistos.delete(id)) emitir(sairOs, id);
  };
  canal.onmessage = (e: MessageEvent<Quadro>) => {
    const q = e.data;
    if (!q || typeof q.de !== "string" || q.de === meuId || (q.para && q.para !== meuId)) return;
    if (q.k === "oi") {
      chegou(q.de);
      post({ k: "oi2", para: q.de });
    } else if (q.k === "oi2" || q.k === "pulso") chegou(q.de);
    else if (q.k === "tchau") foi(q.de);
    else if (q.k === "msg") {
      chegou(q.de);
      emitir(receber, q.dados, q.de);
    }
  };
  // aba que fecha sem dizer tchau (travou, celular matou): some depois de 6 s sem pulso
  const pulso = setInterval(() => {
    post({ k: "pulso" });
    const agora = Date.now();
    for (const [id, t] of vistos) if (agora - t > 6000) foi(id);
  }, 1500);
  const aoFechar = () => void sala.sair();
  if (typeof window !== "undefined") window.addEventListener("pagehide", aoFechar);
  post({ k: "oi" });
  const sala: Sala = {
    meuId,
    enviar(msg, para) {
      post({ k: "msg", para, dados: msg });
    },
    aoReceber(fn) {
      receber.add(fn);
      return () => receber.delete(fn);
    },
    aoEntrar(fn) {
      entrar.add(fn);
      for (const id of vistos.keys()) fn(id);
      return () => entrar.delete(fn);
    },
    aoSair(fn) {
      sairOs.add(fn);
      return () => sairOs.delete(fn);
    },
    aoErro() {
      return () => {};
    },
    pares: () => [...vistos.keys()],
    async sair() {
      if (fechada) return;
      post({ k: "tchau" });
      fechada = true;
      clearInterval(pulso);
      if (typeof window !== "undefined") window.removeEventListener("pagehide", aoFechar);
      canal.close();
    },
  };
  return sala;
}

// ---------------------------------------------------------------- p2p (Trystero)

export interface ServidorTurn {
  urls: string[];
  username: string;
  credential: string;
}

/** Lê o turn.json (scripts/gerar-turn.mjs). Vencido ou malformado vira lista vazia: a party segue só com STUN. */
export function lerTurn(j: unknown, agora = Date.now()): ServidorTurn[] {
  const t = j as { expira?: unknown; servidores?: unknown } | null;
  if (!t || typeof t.expira !== "number" || t.expira <= agora || !Array.isArray(t.servidores)) return [];
  return t.servidores.filter(
    (s): s is ServidorTurn =>
      !!s && Array.isArray(s.urls) && s.urls.length > 0 && s.urls.every((u: unknown) => typeof u === "string" && /^turns?:/.test(u)) && typeof s.username === "string" && typeof s.credential === "string",
  );
}

/** TURN retransmite a conversa (cifrada) quando a rede não deixa conectar direto: 4G/5G, Wi-Fi da universidade. */
async function buscarTurn(): Promise<ServidorTurn[]> {
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/turn.json`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    return r.ok ? lerTurn(await r.json()) : [];
  } catch {
    return [];
  }
}

export async function abrirSalaP2P(salaId: string, senha = ""): Promise<Sala> {
  const [{ joinRoom }, turnConfig] = await Promise.all([import("trystero"), buscarTurn()]);
  // identity "none": chave nova a cada sala, nada guardado no navegador e nenhum id que siga a pessoa entre parties
  const room = joinRoom({ appId: APP_ID, password: senha || undefined, identity: "none", maxReceiveBytes: MAX_BYTES, turnConfig }, salaId);
  const acao = room.makeAction<string>("m");
  const self = await room.getSelf();
  const entrar: Ouvintes<[string]> = new Set();
  const sairOs: Ouvintes<[string]> = new Set();
  const erros: Ouvintes<[string]> = new Set();
  const presentes = new Set<string>();
  room.onPeerJoin(({ peerId }) => {
    presentes.add(peerId);
    emitir(entrar, peerId);
  }, { replay: true });
  room.onPeerLeave(({ peerId }) => {
    presentes.delete(peerId);
    emitir(sairOs, peerId);
  });
  room.onError((e) => {
    // decrypt-failed: alguém com outra senha tentando entrar. Não é erro de quem já está dentro.
    if (e.code === "decrypt-failed") return;
    emitir(erros, e.code === "relay-failed" ? "sem conexão com os relays (internet ou firewall)" : e.code === "peer-connect-failed" ? "não deu para conectar direto com alguém (rede restrita)" : e.message);
  });
  let fechada = false;
  return {
    meuId: self.peerId,
    enviar(msg, para) {
      if (fechada) return;
      acao.send(JSON.stringify(msg), para ? { target: para } : undefined).catch(() => {});
    },
    aoReceber(fn) {
      return acao.onMessage((dados, ctx) => {
        if (typeof dados !== "string" || dados.length > MAX_BYTES) return;
        let m: unknown;
        try {
          m = JSON.parse(dados);
        } catch {
          return;
        }
        fn(m, ctx.peerId);
      });
    },
    aoEntrar(fn) {
      entrar.add(fn);
      for (const id of presentes) fn(id);
      return () => entrar.delete(fn);
    },
    aoSair(fn) {
      sairOs.add(fn);
      return () => sairOs.delete(fn);
    },
    aoErro(fn) {
      erros.add(fn);
      return () => erros.delete(fn);
    },
    pares: () => [...presentes],
    async sair() {
      if (fechada) return;
      fechada = true;
      await room.leave().catch(() => {});
    },
  };
}

export function abrirSala(rede: Rede, salaId: string, senha = ""): Promise<Sala> {
  return rede === "local" ? abrirSalaLocal(salaId, senha) : abrirSalaP2P(salaId, senha);
}
