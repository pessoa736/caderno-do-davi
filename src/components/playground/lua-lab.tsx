"use client";
import { useEffect, useMemo, useState } from "react";
import type { PublicProblem } from "@/content/problems";
import type { Json } from "@/content/types";
import type { LuaSpec } from "@/content/problems/lua";
import type { LuaCaseResult, LuaRun } from "@/lib/lua-harness";
import { runLuaCases, luaShow } from "@/lib/runner";
import { close } from "@/lib/compare";
import { markSolved } from "@/lib/progress";
import { Linha, Md } from "@/lib/md";
import { LuaEditor } from "@/components/playground/lua-editor";
import { Codigo } from "@/components/playground/codigo";
import { Conserte, type Trocas } from "@/components/playground/conserte";
import { gerarAnotacoes, traduzir } from "@/lib/lua-editor";
import { comErro, ehCabeca, facilitar, grupo, monte, proximaAjuda, suspeitos, SEM_AJUDA } from "@/lib/lua-pecas";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowUp, CheckCircle2, Eraser, ListChecks, ListOrdered, NotebookPen, Play, Puzzle, SquarePen, Wrench, XCircle } from "lucide-react";

type Mode = "blocos" | "pseudo" | "conserte" | "editor";
const MODOS: unknown[] = ["blocos", "pseudo", "conserte", "editor"] satisfies Mode[];
const ERROS_PARA_AJUDAR = 2; // depois de tantos Conferir errados nos blocos, aparece o Facilitar

interface Verdict {
  passed: number;
  total: number;
  cases: { ok: boolean; note?: string; error?: string; args: Json[]; expected: Json; got: Json }[];
}

const emPortugues = (r: LuaRun): LuaRun => ({
  fatal: r.fatal && traduzir(r.fatal),
  results: r.results?.map((x) => (x.error === undefined ? x : { ...x, error: traduzir(x.error) })),
});

export function LuaLab({ p, spec }: { p: PublicProblem; spec: LuaSpec }) {
  const pecas = useMemo(() => monte(spec, p.id), [spec, p.id]);
  const key = `lua:${p.id}`;
  const [mode, setMode] = useState<Mode>("blocos");
  const [placed, setPlaced] = useState<number[]>([]);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [fatal, setFatal] = useState<string | null>(null);
  const [ex, setEx] = useState<LuaCaseResult[] | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [hints, setHints] = useState(0);
  // Facilitar (blocos) e Conserte: nada disto fica salvo
  const [erros, setErros] = useState(0);
  const [ajuda, setAjuda] = useState(SEM_AJUDA);
  const [aviso, setAviso] = useState("");
  const [qual, setQual] = useState(0);
  const [trocas, setTrocas] = useState<Trocas>({});
  const [pista, setPista] = useState(0); // 0 nenhuma, 1 três suspeitos, 2 o bloco
  const defeito = useMemo(() => comErro(spec, qual), [spec, qual]);
  const hintList = spec.hints ?? p.hints;
  // nomes de campo que o enunciado de formato cita ({ P = ..., a = ... }): entram nas sugestões do editor
  // definições no formato do Lua Language Server, visiveis das entradas e saídas dos testes
  const defs = useMemo(() => gerarAnotacoes(spec.signature, [...p.examples, ...p.hidden]), [spec.signature, p.examples, p.hidden]);
  const campos = useMemo(() => [...new Set([...(spec.note ?? "").matchAll(/([A-Za-z_]\w*) = /g)].map((m) => m[1]))], [spec.note]);

  const [lido, setLido] = useState(false); // só grava depois de ler: gravar antes apagaria o que estava salvo

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(key) ?? "null");
      if (s) {
        // o que foi salvo pode ser de uma versão antiga do problema ou de um arquivo carregado em /progresso
        if (MODOS.includes(s.mode)) setMode(s.mode);
        if (Array.isArray(s.placed)) setPlaced([...new Set<unknown>(s.placed)].filter((i): i is number => Number.isInteger(i) && (i as number) >= 0 && (i as number) < pecas.length));
        if (typeof s.code === "string") setCode(s.code);
      }
    } catch {}
    setLido(true);
  }, [key, pecas.length]);
  useEffect(() => {
    if (!lido) return;
    try {
      localStorage.setItem(key, JSON.stringify({ mode, placed, code }));
    } catch {} // armazenamento cheio ou bloqueado: o código vale só até fechar a página
  }, [key, lido, mode, placed, code]);

  const montar = (blocos: string[]) => [spec.signature, ...blocos, "end"].join("\n");
  const assembled = montar(placed.map((i) => pecas[i].texto));
  const program = mode === "editor" ? code : mode === "conserte" ? montar(defeito.blocos.map((b, i) => trocas[i] ?? b)) : assembled;
  const visiveis = pecas.map((_, i) => i).filter((i) => !ajuda.fora.includes(i) && ehCabeca(pecas, ajuda, i)); // o que aparece: um botão por grupo colado
  const postos = placed.filter((i) => ehCabeca(pecas, ajuda, i));

  function limparResultado() {
    setVerdict(null);
    setFatal(null);
    setEx(null);
  }

  function switchMode(m: Mode) {
    if (m === "editor" && !code.trim()) setCode(`${defs}\n${placed.length ? assembled : `${spec.signature}\n  \nend`}`);
    if (m !== mode && (m === "conserte" || mode === "conserte")) limparResultado(); // o resultado é de outro programa
    setMode(m);
  }

  function outroErro() {
    setQual((qual + 1) % spec.distractors.length);
    setTrocas({});
    setPista(0);
    limparResultado();
  }

  const ajudaSeguinte = mode === "blocos" && erros >= ERROS_PARA_AJUDAR ? proximaAjuda(pecas, ajuda) : null;
  function facilitarMais() {
    const r = facilitar(pecas, ajuda, placed);
    if (!r) return;
    setAviso(
      ajudaSeguinte === "armadilha"
        ? r.estava ? "Tirei uma armadilha que estava no seu programa." : "Tirei uma armadilha que ainda estava no monte."
        : r.estava ? "Juntei dois blocos vizinhos do seu programa num só." : "Juntei num só dois blocos que vêm um depois do outro.",
    );
    setAjuda(r.ajuda);
    setPlaced(r.postas);
    limparResultado();
  }

  async function runExamples() {
    setBusy(true);
    setVerdict(null);
    const r = emPortugues(await runLuaCases(program, p.functionName, p.examples.map((e) => e.args)));
    setFatal(r.fatal ?? null);
    setEx(r.results ?? null);
    setBusy(false);
  }

  // Confere tudo aqui mesmo: os exemplos e os outros casos, com os esperados que vieram do build.
  async function submit() {
    setBusy(true);
    setFatal(null);
    const todos = [...p.examples, ...p.hidden];
    const r = emPortugues(await runLuaCases(program, p.functionName, todos.map((t) => t.args)));
    setBusy(false);
    if (r.fatal || !r.results) {
      setFatal(r.fatal ?? "falha ao executar");
      if (mode === "blocos") setErros(erros + 1);
      return;
    }
    const cases = todos.map((t, i) => {
      const res = r.results![i];
      const ok = res.error === undefined && close(res.value ?? null, t.expected, p.tolerance);
      return { ok, note: t.note, error: res.error, args: t.args, expected: t.expected, got: res.value ?? null };
    });
    const v: Verdict = { passed: cases.filter((c) => c.ok).length, total: cases.length, cases };
    setVerdict(v);
    if (v.passed !== v.total) {
      if (mode === "blocos") setErros(erros + 1);
    } else if (mode !== "conserte") markSolved(p.id); // consertar não é montar: o problema só fica marcado quando a pessoa faz o programa
  }

  const solved = verdict && verdict.passed === verdict.total;

  return (
    <div className="space-y-4">
      {spec.note && (
        <div className="rounded-lg border-l-4 border-stat bg-stat/5 px-3 py-2 text-sm">
          <Md text={spec.note} className="[&>p]:my-0" />
        </div>
      )}

      <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1">
        {(
          [
            ["blocos", "Blocos", <Puzzle key="i" className="size-4" />],
            ["pseudo", "Ideia", <ListOrdered key="i" className="size-4" />],
            ["conserte", "Conserte", <Wrench key="i" className="size-4" />],
            ["editor", "Editor", <SquarePen key="i" className="size-4" />],
          ] as const
        ).map(([m, label, icon]) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            aria-pressed={mode === m}
            className={cn("flex h-12 flex-col items-center justify-center gap-0.5 rounded-md text-xs sm:h-10 sm:flex-row sm:gap-1.5 sm:text-sm", mode === m ? "bg-background font-medium shadow-sm" : "text-muted-foreground")}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      {mode === "pseudo" && (
        <div className="space-y-2 rounded-xl border p-3">
          <p className="text-xs text-muted-foreground">O plano, em português. Entenda a ideia antes de montar o código.</p>
          <ol className="space-y-1.5">
            {spec.pseudo.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-stat/15 text-xs font-bold">{i + 1}</span>
                <span className="pt-0.5"><Linha text={s} /></span>
              </li>
            ))}
          </ol>
          <Button size="sm" className="h-10" onClick={() => switchMode("blocos")}>
            <Puzzle /> Montar com blocos
          </Button>
        </div>
      )}

      {mode === "blocos" && (
        <div className="space-y-3">
          <div className="space-y-1.5 rounded-xl border bg-muted/30 p-2 font-mono text-[12.5px]">
            <pre className="overflow-x-auto px-2 pt-1 text-[11.5px] leading-4 text-[var(--lua-com)]" data-defs>
              {defs}
            </pre>
            <div className="px-2 py-1 text-stat">{spec.signature}</div>
            {placed.length === 0 && <div className="rounded-lg border-2 border-dashed p-4 text-center font-sans text-xs text-muted-foreground">Toque nos blocos abaixo, na ordem certa. Cuidado: alguns são armadilhas.</div>}
            {postos.map((pi, k) => (
              <div key={pi} className="flex items-stretch gap-1 animate-in fade-in slide-in-from-bottom-1">
                <button
                  onClick={() => { const g = grupo(pecas, ajuda, pi); setPlaced(placed.filter((x) => !g.includes(x))); }}
                  className="min-h-11 min-w-0 flex-1 rounded-lg border border-stat/40 bg-background px-2 py-2 text-left active:scale-[0.98]"
                  aria-label="remover bloco"
                >
                  <Codigo texto={grupo(pecas, ajuda, pi).map((i) => pecas[i].texto).join("\n")} />
                </button>
                {k > 0 && (
                  <button
                    aria-label="subir bloco"
                    onClick={() => {
                      const n = [...postos];
                      [n[k - 1], n[k]] = [n[k], n[k - 1]];
                      setPlaced(n.flatMap((i) => grupo(pecas, ajuda, i)));
                    }}
                    className="flex w-10 shrink-0 items-center justify-center rounded-lg border bg-background active:bg-accent"
                  >
                    <ArrowUp className="size-4" />
                  </button>
                )}
              </div>
            ))}
            <div className="px-2 py-1 text-stat">end</div>
          </div>
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase text-muted-foreground">Blocos disponíveis</h2>
            {placed.length > 0 && (
              <button onClick={() => setPlaced([])} className="flex items-center gap-1 text-xs text-muted-foreground">
                <Eraser className="size-3" /> limpar
              </button>
            )}
          </div>
          <div className="space-y-1.5 font-mono text-[12.5px]">
            {visiveis.map((i) =>
              placed.includes(i) ? null : (
                <button
                  key={i}
                  onClick={() => setPlaced([...placed, ...grupo(pecas, ajuda, i)])}
                  className="block min-h-11 w-full rounded-lg border bg-card px-2 py-2 text-left shadow-sm active:scale-[0.98] active:bg-accent"
                >
                  <Codigo texto={grupo(pecas, ajuda, i).map((j) => pecas[j].texto).join("\n")} />
                </button>
              ),
            )}
            {postos.length === visiveis.length && ajuda.fora.length < spec.distractors.length && (
              <p className="font-sans text-xs text-muted-foreground">Você usou todos os blocos, inclusive as armadilhas?</p>
            )}
          </div>
        </div>
      )}

      {mode === "conserte" && (
        <Conserte
          key={qual}
          assinatura={spec.signature}
          defeito={defeito}
          trocas={trocas}
          onTroca={setTrocas}
          marcados={pista === 0 ? [] : pista === 1 ? suspeitos(spec.blocks.length, defeito.onde, p.id) : [defeito.onde]}
          qual={qual}
          total={spec.distractors.length}
          onOutro={outroErro}
        />
      )}

      {mode === "editor" && <LuaEditor value={code} onChange={setCode} campos={campos} defs={defs} />}

      {mode !== "pseudo" && (
        <div data-barra-lua className="sticky bottom-2 z-20 flex gap-2 rounded-xl border bg-background/95 p-2 shadow-lg backdrop-blur">
          <Button onClick={runExamples} disabled={busy} variant="secondary" className="h-11 flex-1 px-2 sm:px-4">
            <Play /> Testar
          </Button>
          <Button onClick={submit} disabled={busy} className="h-11 flex-1 px-2 sm:px-4">
            <ListChecks /> Conferir
          </Button>
          {(mode === "conserte" ? pista < 2 : hints < hintList.length) && (
            <Button onClick={() => (mode === "conserte" ? setPista(pista + 1) : setHints(hints + 1))} variant="ghost" className="h-11">
              Dica
            </Button>
          )}
          {/* flutuando, o Rascunho cobria o Conferir e a Dica: aqui ele mora na barra (globals.css esconde o outro) */}
          <Button onClick={() => window.dispatchEvent(new Event("rascunho:abrir"))} variant="ghost" className="h-11 w-11 px-0" aria-label="Abrir rascunho" title="Rascunho">
            <NotebookPen />
          </Button>
        </div>
      )}

      {mode === "conserte" && pista > 0 && (
        <p role="status" className="rounded-lg border border-dashed p-3 text-sm">
          {pista === 1 ? "O erro está num dos blocos marcados." : "O erro está no bloco marcado. Leia o que ele faz e compare com o enunciado."}
        </p>
      )}

      {mode !== "conserte" && hints > 0 && (
        <div className="space-y-1 rounded-lg border border-dashed p-3 text-sm">
          {hintList.slice(0, hints).map((h, i) => (
            <div key={i} className="flex gap-2">
              <span className="font-bold text-muted-foreground">{i + 1}.</span>
              <Md text={h} className="[&>p]:my-0" />
            </div>
          ))}
        </div>
      )}

      {fatal && <pre className="overflow-x-auto rounded-lg bg-bad/10 p-3 text-xs whitespace-pre-wrap" data-fatal>{fatal}</pre>}

      {verdict && (
        <div className={cn("space-y-2 rounded-xl border p-3", solved ? "border-ok bg-ok/5" : "border-bad bg-bad/5")}>
          <div className="flex items-center gap-2 font-semibold">
            {solved ? <CheckCircle2 className="size-5 text-ok" /> : <XCircle className="size-5 text-bad" />}
            Testes: {verdict.passed}/{verdict.total}
          </div>
          <div className="flex flex-wrap gap-1">
            {verdict.cases.map((c, i) => (
              <span key={i} className={cn("rounded px-2 py-0.5 text-xs", c.ok ? "bg-ok/20" : "bg-bad/20")}>
                #{i + 1} {c.ok ? "ok" : c.error ? `erro: ${c.error.slice(0, 60)}` : "resultado errado"}
                {!c.ok && c.note ? ` — ${c.note}` : ""}
              </span>
            ))}
          </div>
          {/* o primeiro caso que falhou, inteiro: entrada, esperado e obtido, para dar onde mexer */}
          {(() => {
            const c = verdict.cases.find((x) => !x.ok);
            if (!c) return null;
            return (
              <div className="space-y-0.5 rounded-lg border border-bad/40 bg-background p-2 font-mono text-xs break-all" data-caso-falho>
                <div>
                  {p.functionName}({c.args.map(luaShow).join(", ")})
                </div>
                <div>
                  <span className="text-muted-foreground">esperado: </span>
                  {luaShow(c.expected)}
                </div>
                <div>
                  <span className="text-muted-foreground">obtido: </span>
                  {c.error !== undefined ? <span className="text-bad">erro: {c.error}</span> : luaShow(c.got)}
                </div>
              </div>
            );
          })()}
          {solved && mode === "conserte" && (
            <div className="space-y-1 text-sm" data-era-isto>
              <p>O erro era este bloco:</p>
              <pre className="overflow-x-auto rounded-lg bg-bad/10 p-2 text-xs">{defeito.errado}</pre>
              <p>Uma forma certa:</p>
              <pre className="overflow-x-auto rounded-lg bg-ok/10 p-2 text-xs">{defeito.certo}</pre>
            </div>
          )}
          {solved && (
            <details>
              <summary className="cursor-pointer text-sm">Solução de referência</summary>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-muted p-3 text-xs">{[spec.signature, ...spec.blocks, "end"].join("\n")}</pre>
            </details>
          )}
        </div>
      )}

      {aviso && mode === "blocos" && !verdict && !fatal && (
        <p role="status" className="rounded-lg border border-dashed p-3 text-sm">
          {aviso}
        </p>
      )}
      {ajudaSeguinte && (verdict || fatal) && !solved && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed p-3 text-sm" data-facilitar>
          <span>Travou? Dá para ficar com menos blocos.</span>
          <Button size="sm" variant="secondary" onClick={facilitarMais}>
            {ajudaSeguinte === "armadilha" ? "Tirar uma armadilha" : "Juntar dois blocos"}
          </Button>
        </div>
      )}

      <div className="space-y-2">
        <h2 className="text-sm font-semibold">Exemplos</h2>
        {p.examples.map((e, i) => {
          const r = ex?.[i];
          const ok = r && r.error === undefined && close(r.value ?? null, e.expected, p.tolerance);
          return (
            <div key={i} className={cn("space-y-0.5 rounded-lg border p-2 font-mono text-xs break-all", r && (ok ? "border-ok/60" : "border-bad/60"))}>
              <div className="flex items-start gap-2">
                {r ? ok ? <CheckCircle2 className="size-4 shrink-0 text-ok" /> : <XCircle className="size-4 shrink-0 text-bad" /> : null}
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div>
                    {p.functionName}({e.args.map(luaShow).join(", ")})
                  </div>
                  <div>
                    <span className="text-muted-foreground">esperado: </span>
                    {luaShow(e.expected)}
                  </div>
                  {r && (
                    <div>
                      <span className="text-muted-foreground">obtido: </span>
                      {r.error !== undefined ? <span className="text-bad">erro: {r.error}</span> : luaShow(r.value)}
                    </div>
                  )}
                  {e.note && <div className="font-sans text-muted-foreground">{e.note}</div>}
                  {r?.logs.length ? <pre className="mt-1 rounded bg-muted p-1 whitespace-pre-wrap">{r.logs.join("\n")}</pre> : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
