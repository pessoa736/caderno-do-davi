// Estudar sem internet. Este arquivo só roda no aparelho de quem tocou em "Baixar" na página inicial.
//
// Com internet, as páginas continuam vindo da rede, como antes; a cópia do aparelho só entra quando a rede falha ou
// demora. Quem escreve a cópia é a página (src/lib/sem-internet.ts), sempre de uma versão inteira do site: aqui só se lê.
//
// Para desligar em todos os aparelhos, publique no lugar deste um sw.js que apague os caches "caderno-" e chame
// self.registration.unregister().
const ESPERA_MS = 4000; // rede que não responde nesse tempo perde para a cópia (ônibus, elevador)
const RAIZ = new URL("./", self.location).pathname; // /caderno-do-davi/
const SEM_BARRA = RAIZ.slice(0, -1); // /caderno-do-davi: é assim que o Next escreve o link para a página inicial

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

/** O arquivo que o GitHub Pages serviria: /caderno-do-davi/calculo-2 é calculo-2.html, e a raiz é index.html. */
function arquivo(caminho) {
  const p = caminho.replace(/\/$/, "");
  if (p === SEM_BARRA) return `${RAIZ}index.html`;
  if (p === `${SEM_BARRA}.txt`) return `${RAIZ}index.txt`; // os dados da página inicial, no jeito que o Next pede num link
  return /\.\w+$/.test(p) ? p : `${p}.html`;
}

// Um nome só para cada arquivo: há chunk em pasta com colchete, que o navegador pede ora como [topic], ora como %5Btopic%5D.
const chave = (p) => p.split("/").map((x) => encodeURIComponent(decodeURIComponent(x))).join("/");
const copia = (url) => caches.match(new URL(chave(arquivo(url.pathname)), url).href);

const SEM_COPIA = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sem internet</title>
<body style="font:16px/1.5 system-ui;max-width:32rem;margin:4rem auto;padding:0 1rem;background:#ece3d2;color:#22201d">
<h1 style="font-size:1.4rem">Sem internet</h1><p>Esta página não está na cópia que você baixou. Quando a internet voltar, ela abre normalmente.</p>
<p><a href="${RAIZ}" style="color:inherit">Voltar ao começo do caderno</a></p></body></html>`;

/** Arquivo com o conteúdo no nome (chunk do build): se está no aparelho, é ele mesmo, e nem precisa de rede. */
const doAparelho = async (req, url) => (await copia(url)) ?? fetch(req);

/** Página: a rede manda; a cópia entra se a rede falha, dá erro de servidor ou passa do tempo. */
async function daRede(req, url) {
  const rede = fetch(req);
  rede.catch(() => {}); // a falha é tratada abaixo; sem isto, a promessa que perdeu a corrida vira erro no console
  const inteira = await copia(url);
  // o Next pergunta se a página existe (HEAD) antes de buscar os dados de um link
  const guardada = inteira && req.method === "HEAD" ? new Response(null, { status: 200, headers: inteira.headers }) : inteira;
  if (!guardada)
    return rede.catch(() => (req.mode === "navigate" ? new Response(SEM_COPIA, { status: 503, headers: { "content-type": "text/html; charset=utf-8" } }) : Response.error()));
  return Promise.race([
    rede.then((r) => (r.status >= 500 ? guardada : r), () => guardada),
    new Promise((ok) => setTimeout(ok, ESPERA_MS, guardada)),
  ]);
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (!/^(GET|HEAD)$/.test(e.request.method) || url.origin !== self.location.origin) return;
  if (e.request.headers.has("x-baixar")) return; // é a página baixando a versão nova: a cópia antiga não serve
  if (!url.pathname.startsWith(RAIZ) && ![SEM_BARRA, `${SEM_BARRA}.txt`].includes(url.pathname)) return;
  const p = url.pathname.slice(RAIZ.length);
  if (p.startsWith("videos/") || p === "sem-internet.json") return; // os vídeos ficam de fora; a lista de arquivos é sempre a da rede
  e.respondWith(p.startsWith("_next/static/") ? doAparelho(e.request, url) : daRede(e.request, url));
});
