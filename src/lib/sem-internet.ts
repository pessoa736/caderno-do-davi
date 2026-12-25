// Estudar sem internet: baixa uma cópia inteira do site para o aparelho, só quando a pessoa pede.
// Quem serve a cópia é public/sw.js; quem lista os arquivos é scripts/offline.mjs, no build.
// Cada versão do site vai para um cache próprio. O antigo só sai quando o novo está completo, então parar no meio não estraga
// o que já funcionava, e recomeçar aproveita o que já tinha vindo.

/** O que o botão promete antes de baixar. scripts/offline.mjs barra o build se o site crescer e isto ficar errado. */
export const MB_REDE = 6;
export const MB_APARELHO = 24;

const PREFIXO = "caderno-";
const LISTA = "sem-internet.json";
const AO_MESMO_TEMPO = 6;

export interface Lista {
  versao: string;
  bytes: number;
  arquivos: [caminho: string, bytes: number, resumo: string][];
}
export interface Copia {
  versao: string;
  em: number; // quando terminou de baixar
}

/** `mudou`: o site acabou de ser publicado de novo, e veio um arquivo que não é da versão da lista. */
export type Falha = "rede" | "mudou" | "espaco";
export class ErroAoBaixar extends Error {
  falha: Falha;
  constructor(falha: Falha) {
    super(falha);
    this.falha = falha;
  }
}

const base = () => new URL(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/`, location.href);
/** O endereço de um arquivo, escrito do mesmo jeito que public/sw.js procura: colchete vira %5B. */
const endereco = (caminho: string) => new URL(caminho.split("/").map(encodeURIComponent).join("/"), base()).href;
export const daParaUsar = () => process.env.NEXT_PUBLIC_SEM_INTERNET === "1" && "serviceWorker" in navigator && "caches" in window;

const nossos = async () => (await caches.keys()).filter((k) => k.startsWith(PREFIXO));

/** A cópia completa que está no aparelho, ou null. A lista só é gravada no fim, então ela é a prova de que está inteira. */
export async function copiaGuardada(): Promise<Copia | null> {
  for (const k of (await nossos()).reverse()) {
    const r = await (await caches.open(k)).match(new URL(LISTA, base()).href);
    if (!r) continue;
    const c = (await r.json()) as Copia;
    return { versao: c.versao, em: c.em };
  }
  return null;
}

/** Há um download parado no meio? */
export const pelaMetade = async () => (await nossos()).length > 0 && (await copiaGuardada()) === null;

const buscarLista = async (): Promise<Lista> => {
  const r = await fetch(new URL(LISTA, base()), { cache: "no-cache" });
  if (!r.ok) throw new ErroAoBaixar("rede");
  return r.json();
};

/** A versão que está publicada agora, ou null sem internet. */
export const versaoPublicada = () => buscarLista().then((l) => l.versao, () => null);

/** O começo do SHA-256, como scripts/offline.mjs escreve. O tamanho não basta: duas versões de uma página costumam ter o mesmo. */
const resumir = async (corpo: ArrayBuffer) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", corpo)).slice(0, 6)].map((b) => b.toString(16).padStart(2, "0")).join("");

export async function baixar(andou: (bytes: number, total: number) => void, sinal: AbortSignal): Promise<Copia> {
  let lista: Lista;
  try {
    lista = await buscarLista();
    await navigator.serviceWorker.register(new URL("sw.js", base()));
  } catch {
    throw new ErroAoBaixar("rede");
  }
  const cache = await caches.open(PREFIXO + lista.versao);
  const jaTem = new Set((await cache.keys()).map((r) => r.url));
  let feitos = 0;
  let parou = false; // um arquivo falhou ou a pessoa parou: os que ainda estavam no ar são guardados, mas não mexem mais no andamento
  const fila = [...lista.arquivos];
  const um = async (caminho: string, bytes: number, resumo: string) => {
    const url = endereco(caminho);
    if (!jaTem.has(url)) {
      // chunk com o conteúdo no nome não muda entre versões: o que a cópia antiga tem serve
      const antigo = caminho.startsWith("_next/static/") ? await caches.match(url) : undefined;
      let r: Response;
      try {
        // o cabeçalho avisa public/sw.js para não responder com a cópia antiga quando a rede demora
        r = antigo ?? (await fetch(url, { cache: "no-cache", signal: sinal, headers: { "x-baixar": "1" } }));
        if (!r.ok) throw new ErroAoBaixar(r.status === 404 ? "mudou" : "rede");
        if ((await resumir(await r.clone().arrayBuffer())) !== resumo) throw new ErroAoBaixar("mudou");
      } catch (e) {
        throw e instanceof ErroAoBaixar || sinal.aborted ? e : new ErroAoBaixar("rede");
      }
      try {
        await cache.put(url, r);
      } catch {
        throw new ErroAoBaixar("espaco");
      }
    }
    feitos += bytes;
    if (!parou) andou(feitos, lista.bytes);
  };
  const operario = async () => {
    for (let x = fila.shift(); x; x = fila.shift()) {
      sinal.throwIfAborted();
      await um(...x);
    }
  };
  try {
    await Promise.all(Array.from({ length: AO_MESMO_TEMPO }, operario));
  } catch (e) {
    parou = true;
    fila.length = 0; // os outros param no próximo arquivo
    if (e instanceof ErroAoBaixar && e.falha === "mudou") await caches.delete(PREFIXO + lista.versao);
    throw e;
  }
  const copia: Copia = { versao: lista.versao, em: Date.now() };
  await cache.put(new URL(LISTA, base()).href, new Response(JSON.stringify(copia), { headers: { "content-type": "application/json" } }));
  for (const k of await nossos()) if (k !== PREFIXO + lista.versao) await caches.delete(k);
  navigator.storage?.persist?.().catch(() => {}); // pede para o navegador não apagar a cópia quando faltar espaço
  return copia;
}

export async function apagar(): Promise<void> {
  for (const k of await nossos()) await caches.delete(k);
  const reg = await navigator.serviceWorker.getRegistration(base());
  await reg?.unregister();
}
