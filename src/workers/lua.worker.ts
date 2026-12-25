import fengari from "fengari";
import lapi from "fengari/src/lapi.js";
import { TString } from "fengari/src/lstring.js";
import { checkSyntax, limitarMemoria, rodarLivre, runLua } from "../lib/lua-harness";

limitarMemoria(TString, lapi);

type Pedido =
  | { code: string; fn: string; cases: unknown[][]; segundos: number } // problema do Lua Lab: roda contra os casos
  | { check: string; id: number } // editor: só compila
  | { livre: string; fontes: Record<string, string>; segundos: number }; // playground

self.onmessage = (e: MessageEvent<Pedido>) => {
  const p = e.data;
  if ("check" in p) {
    // checagem de sintaxe do editor: só compila, então não há laço que trave
    self.postMessage({ id: p.id, syntax: checkSyntax(fengari, p.check) });
    return;
  }
  try {
    self.postMessage("livre" in p ? rodarLivre(fengari, p.livre, p.fontes, p.segundos) : runLua(fengari, p.code, p.fn, p.cases as never, p.segundos));
  } catch (err) {
    const motivo = String((err as Error)?.message ?? err);
    self.postMessage("livre" in p ? { saida: [], erro: motivo } : { fatal: motivo });
  }
};

// Handshake: só avisa quando o motor carregou. Sem isso, um bundle quebrado vira "tempo esgotado",
// e o aluno acha que o laço dele não termina.
self.postMessage({ ready: true });
