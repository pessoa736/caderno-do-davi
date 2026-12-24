import fengari from "fengari";
import { luaG_runerror } from "fengari/src/ldebug.js";
import { TValue } from "fengari/src/lobject.js";
import { checkSyntax, limitarTexto, runLua } from "../lib/lua-harness";

limitarTexto(TValue, luaG_runerror);

self.onmessage = (e: MessageEvent<{ code: string; fn: string; cases: unknown[][] } | { check: string; id: number }>) => {
  if ("check" in e.data) {
    // checagem de sintaxe do editor: só compila, então não há laço que trave
    self.postMessage({ id: e.data.id, syntax: checkSyntax(fengari, e.data.check) });
    return;
  }
  const { code, fn, cases } = e.data;
  try {
    self.postMessage(runLua(fengari, code, fn, cases as never));
  } catch (err) {
    self.postMessage({ fatal: String((err as Error)?.message ?? err) });
  }
};

// Handshake: só avisa quando o motor carregou. Sem isso, um bundle quebrado vira "tempo esgotado",
// e o aluno acha que o laço dele não termina.
self.postMessage({ ready: true });
