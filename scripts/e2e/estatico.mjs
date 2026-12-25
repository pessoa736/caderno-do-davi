// Serve a pasta out/ como o GitHub Pages faz: /x vira x.html, pasta sem a barra no fim redireciona para a com barra, e o que
// não existe devolve a 404.html com status 404.
// Usado pelo E2E com E2E_ESTATICO=1, para testar o site que vai para o ar, com a CSP, e não o `next start`.
//   node scripts/e2e/estatico.mjs <pasta> <porta> [arquivo:ms]     (este arquivo demora a sair, como numa rede ruim)
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";

const [pasta, porta] = [path.resolve(process.argv[2] ?? "out"), Number(process.argv[3] ?? 3123)];
const [lento, atraso] = (process.argv[4] ?? "").split(":");
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".mp4": "video/mp4", ".vtt": "text/vtt" };
const arquivo = (p) => existsSync(p) && statSync(p).isFile();

createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (lento && url.endsWith(`/${lento}`)) await new Promise((r) => setTimeout(r, Number(atraso)));
  const base = path.join(pasta, path.normalize(url));
  const achado = !base.startsWith(pasta) ? undefined : [base, `${base}.html`, path.join(base, "index.html")].find(arquivo);
  if (achado?.endsWith("/index.html") && !url.endsWith("/") && !url.endsWith("/index.html")) {
    res.writeHead(301, { location: `${url}/` }).end();
    return;
  }
  const p = achado ?? path.join(pasta, "404.html");
  const { size } = statSync(p);
  const cab = { "content-type": TIPOS[path.extname(p)] ?? "application/octet-stream", "accept-ranges": "bytes" };
  const faixa = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  if (faixa && achado) {
    const a = Number(faixa[1]);
    const b = faixa[2] ? Math.min(Number(faixa[2]), size - 1) : size - 1;
    res.writeHead(206, { ...cab, "content-range": `bytes ${a}-${b}/${size}`, "content-length": b - a + 1 });
    createReadStream(p, { start: a, end: b }).pipe(res);
  } else {
    res.writeHead(achado ? 200 : 404, { ...cab, "content-length": size });
    if (req.method === "HEAD") res.end();
    else createReadStream(p).pipe(res);
  }
}).listen(porta, "127.0.0.1", () => console.log(`servindo ${pasta} em :${porta}`));
