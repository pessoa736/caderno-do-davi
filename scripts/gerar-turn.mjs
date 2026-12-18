// Gera out/turn.json com a credencial TURN da party, para ela conectar em redes fechadas.
// Roda no deploy (nextjs.yml), depois do build: `node scripts/gerar-turn.mjs out/turn.json`.
// TURN_USERNAME e TURN_CREDENTIAL vêm dos Secrets do repositório, para trocar sem commit. Não são segredo depois do
// deploy: o navegador precisa deles, então ficam públicos no site. Use só uma credencial de plano grátis, sem cobrança.
// Para trocar de provedor, mude TURN_URLS no workflow (endereços separados por espaço).
import { writeFile } from "node:fs/promises";

const destino = process.argv[2];
const { TURN_USERNAME: username, TURN_CREDENTIAL: credential, TURN_URLS = "" } = process.env;
const urls = TURN_URLS.split(/\s+/).filter(Boolean);
if (!destino) {
  console.error("uso: node scripts/gerar-turn.mjs <destino.json>");
  process.exit(2);
}
if (!username || !credential) {
  console.log("::warning::Sem TURN_USERNAME/TURN_CREDENTIAL: site sem TURN, a party usa só STUN.");
  process.exit(0);
}
if (!urls.length || !urls.every((u) => /^turns?:/.test(u))) {
  console.log("::error::TURN_URLS precisa ter só endereços turn: ou turns:");
  process.exit(1);
}
// a credencial é fixa; o prazo existe no formato para uma temporária
await writeFile(destino, JSON.stringify({ expira: Date.UTC(2100, 0, 1), servidores: [{ urls, username, credential }] }));
console.log(`TURN: ${urls.length} endereços`);
