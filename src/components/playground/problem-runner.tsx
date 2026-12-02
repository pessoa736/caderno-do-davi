"use client";
import { useEffect, useState } from "react";
import type { PublicProblem } from "@/content/problems";
import { runCases, type CaseResult } from "@/lib/runner";
import { close } from "@/lib/compare";
import { markSolved } from "@/lib/progress";
import { Md } from "@/lib/md";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle2, Play, RotateCcw, Send, XCircle } from "lucide-react";

const show = (v: unknown) => (v === undefined ? "—" : JSON.stringify(v));

interface Verdict {
  passed: number;
  total: number;
  cases: { ok: boolean; note?: string; error?: string }[];
  solution?: string;
}

export function ProblemRunner({ p }: { p: PublicProblem }) {
  const storeKey = `code:${p.id}`;
  const [code, setCode] = useState(p.starter);
  const [busy, setBusy] = useState(false);
  const [fatal, setFatal] = useState<string | null>(null);
  const [ex, setEx] = useState<CaseResult[] | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [hints, setHints] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem(storeKey);
    if (saved) setCode(saved);
  }, [storeKey]);
  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(storeKey, code), 400);
    return () => clearTimeout(t);
  }, [code, storeKey]);

  async function runExamples() {
    setBusy(true);
    setFatal(null);
    setVerdict(null);
    const r = await runCases(code, p.functionName, p.examples.map((e) => e.args));
    setFatal(r.fatal ?? null);
    setEx(r.results ?? null);
    setBusy(false);
  }

  async function submit() {
    setBusy(true);
    setFatal(null);
    const r = await runCases(code, p.functionName, p.hidden.map((h) => h.args));
    if (r.fatal || !r.results) {
      setFatal(r.fatal ?? "falha ao executar");
      setBusy(false);
      return;
    }
    try {
      const res = await fetch(`/api/problems/${p.id}/submit`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ results: r.results.map((c) => (c.error !== undefined ? { error: c.error } : { value: c.value })) }),
      });
      if (!res.ok || !res.headers.get("content-type")?.includes("json")) throw new Error(`HTTP ${res.status}`);
      const v: Verdict = await res.json();
      setVerdict(v);
      if (v.passed === v.total) markSolved(p.id);
    } catch (e) {
      setFatal("Não consegui falar com a API de correção: " + (e as Error).message);
    }
    setBusy(false);
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border">
        <div className="flex items-center justify-between border-b px-3 py-1.5 text-xs text-muted-foreground">
          <span>JavaScript · função {p.functionName}</span>
          <button
            className="flex items-center gap-1 hover:text-foreground"
            onClick={() => {
              if (confirm("Voltar ao código inicial? Seu código atual será perdido.")) setCode(p.starter);
            }}
          >
            <RotateCcw className="size-3" /> reiniciar
          </button>
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Tab") {
              e.preventDefault();
              const t = e.currentTarget;
              const s = t.selectionStart;
              const next = code.slice(0, s) + "  " + code.slice(t.selectionEnd);
              setCode(next);
              requestAnimationFrame(() => (t.selectionStart = t.selectionEnd = s + 2));
            }
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") runExamples();
          }}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          rows={Math.min(24, Math.max(10, code.split("\n").length + 1))}
          className="block w-full resize-y bg-muted/30 p-3 font-mono text-[13px] leading-5 outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={runExamples} disabled={busy} variant="secondary" size="sm">
          <Play /> Rodar exemplos
        </Button>
        <Button onClick={submit} disabled={busy} size="sm">
          <Send /> Enviar (testes ocultos)
        </Button>
        {hints < p.hints.length && (
          <Button onClick={() => setHints(hints + 1)} variant="ghost" size="sm">
            Dica {hints + 1}/{p.hints.length}
          </Button>
        )}
      </div>

      {hints > 0 && (
        <div className="space-y-1 rounded-lg border border-dashed p-3 text-sm">
          {p.hints.slice(0, hints).map((h, i) => (
            <div key={i} className="flex gap-2">
              <span className="font-bold text-muted-foreground">{i + 1}.</span>
              <Md text={h} className="[&>p]:my-0" />
            </div>
          ))}
        </div>
      )}

      {fatal && <pre className="overflow-x-auto rounded-lg bg-bad/10 p-3 text-xs whitespace-pre-wrap">{fatal}</pre>}

      <div className="space-y-2">
        <h2 className="text-sm font-semibold">Exemplos</h2>
        {p.examples.map((e, i) => {
          const r = ex?.[i];
          const ok = r && r.error === undefined && close(r.value, e.expected, p.tolerance);
          return (
            <div key={i} className={cn("space-y-1 rounded-lg border p-2 font-mono text-xs", r && (ok ? "border-ok/60" : "border-bad/60"))}>
              <div className="flex items-start gap-2">
                {r ? ok ? <CheckCircle2 className="size-4 shrink-0 text-ok" /> : <XCircle className="size-4 shrink-0 text-bad" /> : null}
                <div className="min-w-0 flex-1 space-y-0.5 break-all">
                  <div>
                    <span className="text-muted-foreground">{p.functionName}(</span>
                    {e.args.map(show).join(", ")}
                    <span className="text-muted-foreground">)</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">esperado: </span>
                    {show(e.expected)}
                  </div>
                  {r && (
                    <div>
                      <span className="text-muted-foreground">obtido: </span>
                      {r.error !== undefined ? <span className="text-bad">erro: {r.error}</span> : show(r.value)}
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

      {verdict && (
        <div className={cn("space-y-2 rounded-xl border p-3", verdict.passed === verdict.total ? "border-ok bg-ok/5" : "border-bad bg-bad/5")}>
          <div className="font-semibold">
            Testes ocultos: {verdict.passed}/{verdict.total}
          </div>
          <div className="flex flex-wrap gap-1">
            {verdict.cases.map((c, i) => (
              <span key={i} title={c.error ?? c.note} className={cn("rounded px-2 py-0.5 text-xs", c.ok ? "bg-ok/20" : "bg-bad/20")}>
                #{i + 1} {c.ok ? "ok" : c.error ? "erro" : "falhou"}
                {!c.ok && c.note ? ` — ${c.note}` : ""}
              </span>
            ))}
          </div>
          {verdict.solution && (
            <details>
              <summary className="cursor-pointer text-sm">Ver a solução de referência (compare com a sua)</summary>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-muted p-3 text-xs">{verdict.solution}</pre>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
