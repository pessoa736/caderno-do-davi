"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Copy, NotebookPen, Play, RotateCcw, Square } from "lucide-react";
import { exemplos, type Exemplo } from "@/content/playground";
import { bibliotecas, fontes } from "@/lib/ect-modulos";
import { comValor, controles, type Controle } from "@/lib/ect-controles";
import { alinhar, linhasDeUso } from "@/lib/ect-doc";
import { lerErro, nomesDoCodigo } from "@/lib/lua-editor";
import { IMPORTS, type SaidaLua } from "@/lib/lua-harness";
import { Idx } from "@/lib/idx";
import { pararLivre, prepararLivre, rodarPrograma, soltarLivre } from "@/lib/runner";
import { Knob } from "@/components/sims/controls";
import { Button } from "@/components/ui/button";
import { Info } from "@/components/ui/info";
import { Bibliotecas, LuaLido } from "./bibliotecas";
import { Figura, Tabela } from "./figura";
import { LuaEditor, type LuaEditorApi } from "./lua-editor";

export interface GrupoExemplos {
  materia: string;
  topicos: { id: string; titulo: string }[];
}

const DEFS = bibliotecas.map((b) => b.classes).join("\n"); // os campos de Viga, Secao, Vetor… para o editor
const PRIMEIRO = "quimica/gases-ideais";
const ZERO = "do-zero"; // a tela em branco também é uma escolha
const todos: Record<string, Exemplo> = { ...exemplos, [ZERO]: { desafio: "", codigo: "" } };

interface Resultado {
  vez: number;
  saida: SaidaLua[];
  erro?: { linha?: number; msg: string };
  parado?: boolean;
}

/** O que o print escreveu. Comprido, rola dentro da caixa. */
function Texto({ texto }: { texto: string }) {
  const longo = texto.length > 700 || texto.split("\n").length > 18;
  return (
    <pre className="max-h-96 overflow-auto rounded-lg bg-muted/40 p-3 font-mono text-[13px] leading-5 whitespace-pre-wrap [overflow-wrap:anywhere]" tabIndex={longo ? 0 : undefined} data-saida-texto>
      {alinhar(texto)}
    </pre>
  );
}

function Saida({ saida }: { saida: SaidaLua[] }) {
  return saida.map((s, i) =>
    "texto" in s ? (
      <Texto key={i} texto={s.texto.join("").replace(/\n$/, "")} />
    ) : "tabela" in s ? (
      <Tabela key={i} cabecalho={s.tabela.cabecalho} linhas={s.tabela.linhas} />
    ) : (
      <div key={i} className="rounded-xl border bg-card p-3 pb-1.5">
        <Figura f={s.figura} />
      </div>
    ),
  );
}

export function Playground({ grupos }: { grupos: GrupoExemplos[] }) {
  const [id, setId] = useState(PRIMEIRO);
  const [codigo, setCodigo] = useState(todos[PRIMEIRO].codigo);
  const [r, setR] = useState<Resultado | null>(null);
  const [demora, setDemora] = useState(false); // só mostra "Parar" se não terminou logo
  const [verImports, setVerImports] = useState(false);
  const [aberta, setAberta] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const editor = useRef<LuaEditorApi>(null);
  const saida = useRef<HTMLDivElement>(null);
  const mexidos = useRef<Record<string, string>>({}); // o que a pessoa mudou em cada exemplo, enquanto a página está aberta
  const rodando = useRef(false);
  const vez = useRef(0);
  const fila = useRef<string | null>(null);

  /** Roda; se já há um programa rodando, guarda este para logo depois (arrastar um controle pede dezenas por segundo). */
  const rodar = useCallback(async (c: string, mostrar = false) => {
    if (rodando.current) {
      fila.current = c;
      return;
    }
    rodando.current = true;
    const t = setTimeout(() => setDemora(true), 350);
    for (let proximo: string | null = c; proximo !== null; ) {
      fila.current = null;
      const x = await rodarPrograma(proximo, fontes);
      setR({ vez: ++vez.current, saida: x.saida, parado: x.parado, erro: x.erro === undefined ? undefined : lerErro(x.erro) });
      proximo = fila.current;
    }
    rodando.current = false;
    clearTimeout(t);
    setDemora(false);
    // no celular a saída fica embaixo do código: só rola se ela não estiver à vista
    if (mostrar) requestAnimationFrame(() => {
      const b = saida.current?.getBoundingClientRect();
      if (b && b.top > innerHeight - 220) saida.current!.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  }, []);

  const abrir = useCallback((novo: string) => {
    const c = mexidos.current[novo] ?? todos[novo].codigo;
    setId(novo);
    setCodigo(c);
    rodar(c);
  }, [rodar]);

  useEffect(() => {
    prepararLivre();
    const pedido = new URLSearchParams(location.search).get("exemplo") ?? "";
    abrir(pedido in todos ? pedido : PRIMEIRO);
    return soltarLivre; // o motor sai da memória com a página
  }, [abrir]);

  const muda = (c: string) => {
    mexidos.current[id] = c;
    setCodigo(c);
  };
  const mexe = (k: Controle, v: number) => {
    const c = comValor(codigo, k, v);
    muda(c);
    rodar(c);
  };
  const ks = useMemo(() => controles(codigo), [codigo]);
  const original = codigo === todos[id].codigo;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1500);
    } catch {} // sem permissão: dá para selecionar no editor
  }

  return (
    <div
      className="space-y-4"
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          rodar(codigo, true);
        }
      }}
    >
      <div className="flex items-center gap-1">
        <h1 className="text-2xl font-bold">Playground</h1>
        <Info titulo="Como funciona">
          <p>Um programa em Lua para mexer à vontade. Mude um número, preveja o que vai acontecer e toque em Rodar (ou Ctrl+Enter).</p>
          <p>
            As bibliotecas do caderno já vêm carregadas, uma por matéria: <code>plot</code> desenha, e <code>print</code> escreve. No fim da página está o que cada uma tem.
          </p>
          <p>
            Uma linha como <code>local T = 300 -- temperatura (K): 100 a 900</code> vira um controle deslizante.
          </p>
          <p>Nada fica salvo: ao sair da página, o código volta ao exemplo. Para guardar, copie.</p>
        </Info>
      </div>

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-x-6">
        <div className="min-w-0 space-y-3">
          <div className="flex items-end gap-1">
            <label className="min-w-0 flex-1 space-y-1">
              <span className="text-xs text-muted-foreground">Exemplo</span>
              <select
                value={id}
                onChange={(e) => {
                  history.replaceState(null, "", `${location.pathname}?exemplo=${e.target.value}`);
                  abrir(e.target.value);
                }}
                className="h-11 w-full rounded-lg border bg-card px-2 text-sm"
              >
                {grupos.map((g) => (
                  <optgroup key={g.materia} label={g.materia}>
                    {g.topicos.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.titulo}
                      </option>
                    ))}
                  </optgroup>
                ))}
                <option value={ZERO}>Começar do zero</option>
              </select>
            </label>
            <Button
              variant="ghost"
              className="h-11 w-11 px-0"
              disabled={original}
              aria-label="Voltar ao código original"
              title="Voltar ao original"
              onClick={() => {
                delete mexidos.current[id];
                abrir(id);
              }}
            >
              <RotateCcw />
            </Button>
            <Button variant="ghost" className="h-11 w-11 px-0" aria-label={copiado ? "Copiado" : "Copiar o código"} title="Copiar" onClick={copiar}>
              <Copy className={copiado ? "text-ok" : undefined} />
            </Button>
          </div>

          {todos[id].desafio && (
            <p className="border-l-4 border-hl pl-3 text-sm" data-desafio>
              <Idx>{todos[id].desafio}</Idx>
            </p>
          )}

          <div>
            <button onClick={() => setVerImports(!verImports)} aria-expanded={verImports} className="flex min-h-9 items-center gap-1 text-xs text-muted-foreground hover:text-foreground" data-imports>
              {verImports ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
              {bibliotecas.length} bibliotecas já carregadas
            </button>
            {verImports && <LuaLido codigo={IMPORTS} />}
          </div>

          <LuaEditor ref={editor} value={codigo} onChange={muda} defs={DEFS} libs={bibliotecas} />
        </div>

        {/* no celular a barra fica presa embaixo da tela enquanto se lê o código e a saída */}
        <div data-barra-lua className="sticky bottom-2 z-20 order-last flex gap-2 rounded-xl border bg-background/95 p-2 shadow-lg backdrop-blur lg:col-start-1 lg:row-start-2 lg:self-start">
          {demora ? (
            <Button
              variant="secondary"
              className="h-11 flex-1"
              onClick={() => {
                fila.current = null; // parar é parar tudo, e não só o programa da vez
                pararLivre();
              }}
            >
              <Square /> Parar
            </Button>
          ) : (
            <Button className="h-11 flex-1" onClick={() => rodar(codigo, true)}>
              <Play /> Rodar
            </Button>
          )}
          <Button onClick={() => window.dispatchEvent(new Event("rascunho:abrir"))} variant="ghost" className="h-11 w-11 px-0" aria-label="Abrir rascunho" title="Rascunho">
            <NotebookPen />
          </Button>
        </div>

        <div ref={saida} className={`min-w-0 scroll-mt-20 space-y-3 lg:row-span-3 ${r ? "" : "min-h-[30rem]"}`} data-saida={r ? (r.erro ? "erro" : r.parado ? "parado" : "ok") : "rodando"} data-vez={r?.vez}>
          <h2 className="sr-only">Saída</h2>
          {ks.length > 0 && (
            <div className="space-y-2 rounded-xl border p-3" data-controles>
              {ks.map((k) => (
                <Knob key={k.nome} label={k.rotulo} value={k.valor} set={(v) => mexe(k, v)} min={k.min} max={k.max} step={k.passo} />
              ))}
            </div>
          )}
          {/* antes da saída: a página rola até aqui, e o erro tem de ser a primeira coisa à vista */}
          {r?.erro && (
            <div className="rounded-lg border border-bad/50 bg-bad/10 p-3 text-sm" role="alert" data-erro>
              {r.erro.linha !== undefined && (
                <button className="font-semibold underline underline-offset-2" onClick={() => editor.current?.irPara(r.erro!.linha!)}>
                  Linha {r.erro.linha}
                </button>
              )}
              {r.erro.linha !== undefined && ": "}
              {r.erro.msg}
            </div>
          )}
          {r && <Saida saida={r.saida} />}
          {r?.parado && <p className="text-sm text-muted-foreground" role="status">Parado.</p>}
          {r && !r.erro && !r.parado && !r.saida.length && (
            <p className="text-sm text-muted-foreground" role="status">
              Rodou, mas não mostrou nada. Use <code>print(…)</code> para escrever ou <code>plot.linha(…)</code> para desenhar.
            </p>
          )}
          {!r && <p className="text-sm text-muted-foreground" role="status">Carregando o Lua…</p>}
        </div>
      </div>

      <Bibliotecas libs={bibliotecas} fontes={fontes} aberta={aberta} onAbrir={setAberta} onUsar={(f) => editor.current?.inserirLinha(linhasDeUso(f, nomesDoCodigo(codigo)))} />
    </div>
  );
}
