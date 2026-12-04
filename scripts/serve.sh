#!/usr/bin/env bash
# Servidor de produção em segundo plano, com grupo de processos próprio e PID file, para poder parar
# tudo sem deixar órfão (no Termux, matar só o wrapper deixa o next-server vivo e a porta presa).
#
#   npm run build && npm run serve        # http://localhost:3123  (PORT=... troca a porta)
#   npm run serve:stop
#   bash scripts/serve.sh status
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd)
PORT=${PORT:-3123}
RUN=${TMPDIR:-/tmp}
PIDF=$RUN/caderno-do-davi.pid
LOG=$RUN/caderno-do-davi.log
alive() { [ -f "$PIDF" ] && kill -0 "$(cat "$PIDF")" 2>/dev/null; }

case "${1:-status}" in
  start)
    if alive; then echo "já no ar (pid $(cat "$PIDF")) em :$PORT"; exit 0; fi
    curl -s -m 1 -o /dev/null "http://127.0.0.1:$PORT/"
    [ $? -eq 7 ] || { echo "ABORT: a porta $PORT já responde por outro processo (órfão?). Identifique antes de matar."; exit 2; }
    [ -f "$ROOT/.next/BUILD_ID" ] || { echo "sem build: rode npm run build"; exit 2; }
    newer=$(find "$ROOT/src" "$ROOT/next.config.ts" "$ROOT/package.json" -type f -newer "$ROOT/.next/BUILD_ID" 2>/dev/null | head -1)
    [ -z "$newer" ] || echo "AVISO: há código mais novo que o build ($newer). Rode npm run build."
    set -m
    cd "$ROOT" || exit 1
    node node_modules/next/dist/bin/next start -p "$PORT" -H 0.0.0.0 >"$LOG" 2>&1 &
    echo $! >"$PIDF"
    disown
    for i in $(seq 1 40); do
      curl -sf -m 1 "http://127.0.0.1:$PORT/" >/dev/null && { echo "no ar: http://localhost:$PORT (pid $(cat "$PIDF"), log $LOG)"; exit 0; }
      sleep 0.5
    done
    echo "não subiu; últimas linhas de $LOG:"; tail -5 "$LOG"; exit 3 ;;
  stop)
    if ! alive; then echo "não está rodando"; rm -f "$PIDF"; exit 0; fi
    p=$(cat "$PIDF")
    kill -TERM -- "-$p" 2>/dev/null; sleep 1; kill -KILL -- "-$p" 2>/dev/null
    rm -f "$PIDF"; echo "parado" ;;
  status)
    if alive; then echo "no ar (pid $(cat "$PIDF")) em :$PORT"; else echo "parado"; fi ;;
  *) echo "uso: serve.sh start|stop|status"; exit 1 ;;
esac
