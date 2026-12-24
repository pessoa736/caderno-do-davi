// Põe a política de segurança de conteúdo (CSP) em cada página do site estático. Roda sozinho depois do build (`postbuild`),
// só no build do GitHub Pages: lá não dá para mandar cabeçalho, então a política vai num <meta> no começo do <head>.
//
// O que ela garante: só roda script que saiu do próprio build. Os arquivos .js vêm do próprio endereço, e os scripts
// escritos dentro do HTML (o do tema e os dados que o Next põe na página) entram pelo hash. Se um dia algum texto de fora
// virar HTML por engano, o script dele não roda, e a página não consegue mandar nada para outro site.
//
// Fica de fora, por limite do <meta> ou do navegador: `frame-ancestors`, e o WebRTC da party, que nenhuma diretiva
// controla. O Worker do Lua não herda a política da página; quem o segura é src/lib/lua-harness.ts.
//   node scripts/csp.mjs [pasta]      (padrão: out)
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

if (process.env.npm_lifecycle_event === "postbuild" && process.env.GITHUB_PAGES !== "true") process.exit(0);

const pasta = process.argv[2] ?? "out";
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;
const CHARSET = /<meta charset="utf-8"\s*\/?>/i;

const politica = (hashes) =>
  [
    "default-src 'self'",
    `script-src 'self' ${hashes.map((h) => `'sha256-${h}'`).join(" ")}`,
    "style-src 'self' 'unsafe-inline'", // o KaTeX e as simulações posicionam com style=""
    "img-src 'self' data: blob:", // blob: e data: são a semana da party virando PNG
    "connect-src 'self' wss:", // wss: são os relays do Nostr, por onde os navegadores da party se acham
    "worker-src 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");

let paginas = 0;
let scripts = 0;
for (const f of await readdir(pasta, { recursive: true })) {
  if (!f.endsWith(".html")) continue;
  const arq = path.join(pasta, f);
  const html = await readFile(arq, "utf8");
  if (html.includes('http-equiv="Content-Security-Policy"')) continue; // já tem: rodar duas vezes não muda nada
  if (!CHARSET.test(html)) throw new Error(`${f}: não achei o <meta charset> para pôr a CSP logo depois`);
  const dentro = [...html.matchAll(SCRIPT)].filter((m) => !/\ssrc=/.test(m[1])).map((m) => m[2]);
  // a política só vale para o que vem depois dela: um script antes escaparia
  if (html.search(/<script\b/) < html.search(CHARSET)) throw new Error(`${f}: há um script antes do <meta charset>`);
  const hashes = [...new Set(dentro.map((s) => createHash("sha256").update(s, "utf8").digest("base64")))];
  await writeFile(arq, html.replace(CHARSET, (m) => `${m}<meta http-equiv="Content-Security-Policy" content="${politica(hashes)}"/>`));
  paginas++;
  scripts += hashes.length;
}
if (!paginas) throw new Error(`nenhuma página nova em ${pasta}/`);
console.log(`CSP em ${paginas} páginas (${scripts} scripts por hash)`);
