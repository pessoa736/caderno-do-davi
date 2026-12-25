import fengari from "fengari";
import { luaG_runerror } from "fengari/src/ldebug.js";
import { TValue } from "fengari/src/lobject.js";
import { checkSyntax, limitarTexto, rodarLivre, runLua } from "../lib/lua-harness";

limitarTexto(TValue, luaG_runerror);

type Pedido =
  | { code: string; fn: string; cases: unknown[][] } // problema do Lua Lab: roda contra os casos
  | { check: string; id: number } // editor: só compila
  | { livre: string; fontes: Record<string, string> }; // playground

self.onmessage = (e: MessageEvent<Pedido>) => {
  const p = e.data;
  if ("check" in p) {
    // checagem de sintaxe do editor: só compila, então não há laço que trave
    self.postMessage({ id: p.id, syntax: checkSyntax(fengari, p.check) });
    return;
  }
  try {
    self.postMessage("livre" in p ? rodarLivre(fengari, p.livre, p.fontes) : runLua(fengari, p.code, p.fn, p.cases as never));
  } catch (err) {
    const motivo = String((err as Error)?.message ?? err);
    self.postMessage("livre" in p ? { saida: [], erro: motivo } : { fatal: motivo });
  }
};

// Handshake: só avisa quando o motor carregou. Sem isso, um bundle quebrado vira "tempo esgotado",
// e o aluno acha que o laço dele não termina.
self.postMessage({ ready: true });
