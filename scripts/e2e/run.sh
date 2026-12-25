#!/usr/bin/env bash
# E2E no celular com limpeza garantida: sobe `next start` + 1 Chromium headless, roda scripts/e2e/e2e.mjs
# e derruba tudo ao sair (trap), mesmo se o teste quebrar, estourar o tempo ou levar Ctrl-C.
#
#   npm run build && npm run e2e          # tudo
#   ONLY=lua npm run e2e                  # uma seção: rotas | leitura | exercicios | lua | playground | sims | varredura | grade | party | offline (só com E2E_ESTATICO=1)
#   GITHUB_PAGES=true npm run build && E2E_ESTATICO=1 npm run e2e    # o site estático que vai para o ar, com a CSP
#
# Por que assim (Termux): `process_manage kill` e `pkill -f` matam só o shell-wrapper e deixam servidor e
# Chromium órfãos (ppid=1) por horas; a rodada seguinte falha em EADDRINUSE e o teste passa a rodar contra o
# build VELHO sem avisar. Aqui: aborta se a porta já responde, aborta se o build é mais velho que o código,
# cada serviço ganha grupo de processos próprio (set -m) e o trap mata o grupo inteiro.
# Poucos processos de propósito: o Android corta apps com muitos filhos (limite de 32 "phantom processes").
set -u
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
PORT=${E2E_PORT:-3123}
CDP=${E2E_CDP:-9333}
CHROME=${CHROME:-chromium-browser}
OUT=${E2E_OUT:-$ROOT/.e2e}
mkdir -p "$OUT"

busy() { curl -s -m 1 -o /dev/null "http://127.0.0.1:$1/"; [ $? -ne 7 ]; }   # curl 7 = recusou conexão = livre
for p in "$PORT" "$CDP"; do
  if busy "$p"; then echo "ABORT: porta $p já responde (órfão de rodada anterior?). Identifique o processo antes de matar."; exit 2; fi
done
[ -f "$ROOT/.next/BUILD_ID" ] || { echo "ABORT: sem build. Rode: npm run build"; exit 2; }
stale=$(find "$ROOT/src" "$ROOT/next.config.ts" "$ROOT/package.json" -type f -newer "$ROOT/.next/BUILD_ID" 2>/dev/null | head -3)
[ -z "$stale" ] || { echo "ABORT: build desatualizado, editados depois dele:"; echo "$stale"; echo "Rode: npm run build"; exit 2; }

PROFILE=$(mktemp -d "$OUT/chr-XXXXXX")
PIDS=()
rm -f "$OUT/pmax"
cleanup() {
  trap - EXIT
  for p in "${PIDS[@]}"; do kill -TERM -- "-$p" 2>/dev/null; done
  sleep 2
  for p in "${PIDS[@]}"; do kill -KILL -- "-$p" 2>/dev/null; done
  sleep 0.5
  for p in "$PORT" "$CDP"; do busy "$p" && echo "AVISO: porta $p ainda responde após o cleanup"; done
  rm -rf "$PROFILE"
  echo "[cleanup] processos do usuário agora: $(ps -e -o pid= | wc -l)"
}
trap cleanup EXIT
trap 'exit 143' TERM INT HUP

set -m   # cada `&` abaixo vira líder do próprio grupo -> `kill -- -PID` derruba a árvore inteira
cd "$ROOT" || exit 1
if [ -n "${E2E_ESTATICO:-}" ]; then
  grep -q 'http-equiv="Content-Security-Policy"' "$ROOT/out/index.html" 2>/dev/null || { echo "ABORT: out/ não tem a CSP. Rode: GITHUB_PAGES=true npm run build"; exit 2; }
  node scripts/e2e/estatico.mjs out "$PORT" >"$OUT/next.log" 2>&1 &
else
  node node_modules/next/dist/bin/next start -p "$PORT" -H 127.0.0.1 >"$OUT/next.log" 2>&1 &
fi
PIDS+=($!)
"$CHROME" --headless=new --no-sandbox --disable-gpu --in-process-gpu --no-zygote \
  --disable-dev-shm-usage --disable-breakpad --disable-extensions --disable-component-update \
  --disable-background-networking --no-first-run --renderer-process-limit=1 \
  --disable-features=Translate,MediaRouter,OptimizationHints,IsolateOrigins,site-per-process \
  --remote-debugging-port="$CDP" --user-data-dir="$PROFILE" --window-size=412,892 about:blank \
  >"$OUT/chrome.log" 2>&1 &
PIDS+=($!)
( mx=0; while :; do n=$(ps -e -o pid= | wc -l); if [ "$n" -gt "$mx" ]; then mx=$n; echo "$mx" >"$OUT/pmax"; fi; sleep 1; done ) &
PIDS+=($!)

for i in $(seq 1 60); do curl -sf -m 1 "http://127.0.0.1:$PORT/" >/dev/null && break; sleep 0.5; done
for i in $(seq 1 60); do curl -sf -m 1 "http://127.0.0.1:$CDP/json/version" >/dev/null && break; sleep 0.5; done
curl -sf -m 2 "http://127.0.0.1:$PORT/" >/dev/null || { echo "ABORT: o servidor não subiu"; tail -5 "$OUT/next.log"; exit 3; }
curl -sf -m 2 "http://127.0.0.1:$CDP/json/version" >/dev/null || { echo "ABORT: chromium não subiu"; tail -5 "$OUT/chrome.log"; exit 3; }
echo "[ok] app :$PORT e chromium :$CDP no ar; processos agora: $(ps -e -o pid= | wc -l)"

E2E_BASE="http://localhost:$PORT" E2E_CDP="$CDP" E2E_OUT="$OUT" timeout -k 5 "${E2E_TIMEOUT:-420}" node scripts/e2e/e2e.mjs 2>"$OUT/e2e.err"
rc=$?
grep -v -i -E "warning|reparsing|trace-warnings" "$OUT/e2e.err" | head -20
echo "[e2e] exit=$rc  pico de processos=$(cat "$OUT/pmax" 2>/dev/null)  capturas: $OUT/shots"
exit $rc
