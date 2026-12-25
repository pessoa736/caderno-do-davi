// Lista do que o botão "Estudar sem internet" baixa: out/sem-internet.json. Roda sozinho depois do build (`postbuild`), por
// último, porque a CSP muda as páginas. Ficam de fora os vídeos (24 MB) e os .txt do Next, que são as páginas de novo em
// outro formato: sem eles, um link aberto sem internet carrega a página inteira, da cópia. A exceção é a página inicial,
// porque o link para ela é /caderno-do-davi, sem a barra, e esse endereço o service worker não alcança.
//   node scripts/offline.mjs [pasta]      (padrão: out)
import { createHash } from "node:crypto";
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";

if (process.env.npm_lifecycle_event === "postbuild" && process.env.GITHUB_PAGES !== "true") process.exit(0);

const pasta = process.argv[2] ?? "out";
const DA_INICIAL = ["index.txt", "__next._index.txt", "__next._tree.txt", "__next.__PAGE__.txt"];
const entra = (f) =>
  f.endsWith(".txt") ? DA_INICIAL.includes(f) : !/^(videos\/|_not-found|404\.html$|sw\.js$|sem-internet\.json$|\.nojekyll$)/.test(f);

const arquivos = [];
const soma = createHash("sha256");
let rede = 0;
for (const f of (await readdir(pasta, { recursive: true })).map((x) => x.split(path.sep).join("/")).sort()) {
  const arq = path.join(pasta, f);
  if (!entra(f) || !(await stat(arq)).isFile()) continue;
  const conteudo = await readFile(arq);
  soma.update(f).update(conteudo);
  arquivos.push([f, conteudo.length, createHash("sha256").update(conteudo).digest("hex").slice(0, 12)]);
  rede += /\.(html|js|css|txt|json|svg|webmanifest)$/.test(f) ? gzipSync(conteudo).length : conteudo.length; // o GitHub Pages manda texto comprimido
}
for (const f of [...DA_INICIAL, "index.html", "manifest.webmanifest"]) if (!arquivos.some(([x]) => x === f)) throw new Error(`falta ${f} em ${pasta}/`);
const bytes = arquivos.reduce((s, [, b]) => s + b, 0);

// o botão diz o tamanho antes de baixar; se o site crescer, o texto tem de acompanhar
const { MB_REDE, MB_APARELHO } = await import("../src/lib/sem-internet.ts");
for (const [nome, dito, real] of [["MB_REDE", MB_REDE, rede / 1e6], ["MB_APARELHO", MB_APARELHO, bytes / 1e6]])
  if (Math.abs(dito - real) > Math.max(1, 0.2 * real)) throw new Error(`${nome} diz ${dito} MB e são ${real.toFixed(1)}: ajuste em src/lib/sem-internet.ts`);

await writeFile(path.join(pasta, "sem-internet.json"), JSON.stringify({ versao: soma.digest("hex").slice(0, 12), bytes, arquivos }));
console.log(`sem internet: ${arquivos.length} arquivos, ${(rede / 1e6).toFixed(1)} MB de rede, ${(bytes / 1e6).toFixed(1)} MB no aparelho`);
