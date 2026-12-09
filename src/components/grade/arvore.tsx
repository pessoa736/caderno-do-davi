"use client";
import { useMemo, useState } from "react";
import { arvore, cadeia, codigosDe, posicoes, satisfaz, type Grade } from "@/lib/grade";
import type { Marca } from "@/lib/grade-store";
import { Detalhe, MarcaBotoes } from "./comum";

const W = 156;
const H = 46;
const GX = 44;
const GY = 12;
const PAD = 8;

const corta = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

/** Quebra o nome em até duas linhas de ~25 caracteres. */
function duasLinhas(nome: string): [string, string] {
  const max = 25;
  if (nome.length <= max) return [nome, ""];
  const palavras = nome.split(" ");
  let a = "";
  while (palavras.length && (a + " " + palavras[0]).trim().length <= max) a = (a + " " + palavras.shift()).trim();
  if (!a) a = palavras.shift() ?? "";
  return [corta(a, max), corta(palavras.join(" "), max)];
}

export function Arvore({ g, marcas }: { g: Grade; marcas: Record<string, Marca> }) {
  const [todas, setTodas] = useState(false);
  const [sel, setSel] = useState<string | null>(null);

  // o que aparece: obrigatórias, optativas marcadas e os pré/correquisitos delas que estão na grade;
  // com "todas", entra também toda optativa que tem requisito ou libera algo
  const codigos = useMemo(() => {
    const s = new Set<string>();
    for (const it of g.itens.values()) {
      if (it.obrigatoria || marcas[it.code]) s.add(it.code);
      else if (todas && (it.pre || it.co || g.libera.has(it.code))) s.add(it.code);
    }
    for (let mudou = true; mudou; ) {
      mudou = false;
      for (const c of [...s])
        for (const d of [...codigosDe(g.itens.get(c)!.pre), ...codigosDe(g.itens.get(c)!.co)])
          if (g.itens.has(d) && !s.has(d)) s.add(d), (mudou = true);
    }
    return [...s];
  }, [g, marcas, todas]);

  const nos = useMemo(() => arvore(g, codigos), [g, codigos]);
  const pos = useMemo(
    () => posicoes(nos, (c) => `${String(g.itens.get(c)!.nivel ?? 9).padStart(2, "0")}${g.itens.get(c)!.obrigatoria ? 0 : 1}${c}`),
    [nos, g],
  );
  const sel2 = sel && pos.has(sel) ? sel : null;
  const destaque = useMemo(() => (sel2 ? cadeia(nos, sel2) : null), [nos, sel2]);

  const ncol = Math.max(0, ...nos.map((n) => n.camada)) + 1;
  const nlin = Math.max(0, ...[...pos.values()].map((p) => p.lin)) + 1;
  const x = (col: number) => PAD + col * (W + GX);
  const y = (lin: number) => PAD + lin * (H + GY);
  const largura = PAD * 2 + ncol * W + (ncol - 1) * GX;
  const altura = PAD * 2 + nlin * H + (nlin - 1) * GY;

  const feito = (c: string) => marcas[c] === "feita";
  const liberada = (c: string) => !feito(c) && satisfaz(g.itens.get(c)!.pre, feito);
  const aceso = (c: string) => !destaque || c === sel2 || destaque.antes.has(c) || destaque.depois.has(c);

  const arestas: { de: string; para: string; co: boolean }[] = [];
  for (const n of nos) {
    for (const d of n.deps) arestas.push({ de: d, para: n.code, co: false });
    for (const d of n.cos) arestas.push({ de: d, para: n.code, co: true });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Da esquerda para a direita: a primeira coluna são as matérias sem pré-requisito, e cada coluna seguinte precisa de alguma da anterior.
        Seta cheia é pré-requisito, tracejada é correquisito. Toque numa matéria para acender o que ela precisa e o que ela libera.
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-sm border border-[var(--green)] bg-[var(--green)]/30" /> já paguei
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-sm border border-[var(--cursando)] bg-[var(--cursando)]/30" /> estou pagando
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-sm border-2 border-foreground" /> já posso pagar
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-sm border border-[var(--hl)] bg-[var(--hl)]/25" /> optativa que quero
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-sm border border-border bg-card" /> ainda bloqueada
        </span>
        <label className="ml-auto flex min-h-10 items-center gap-2 text-sm">
          <input type="checkbox" checked={todas} onChange={(e) => setTodas(e.target.checked)} className="size-4" />
          todas as optativas com requisito
        </label>
      </div>

      <div className="overflow-x-auto rounded-lg border bg-card/40" data-arvore>
        <svg
          width={largura}
          height={altura}
          viewBox={`0 0 ${largura} ${altura}`}
          role="img"
          aria-label={`Árvore de pré-requisitos com ${nos.length} matérias em ${ncol} colunas`}
          className="block"
        >
          <defs>
            <marker id="seta" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L8,4 L0,8 z" fill="currentColor" />
            </marker>
          </defs>
          <g className="text-muted-foreground">
            {arestas.map(({ de, para, co }) => {
              const a = pos.get(de)!;
              const b = pos.get(para)!;
              const on = !destaque || ((de === sel2 || destaque.antes.has(de)) && (para === sel2 || destaque.antes.has(para))) || ((de === sel2 || destaque.depois.has(de)) && (para === sel2 || destaque.depois.has(para)));
              let d: string;
              if (a.col === b.col) {
                // correquisito na mesma coluna: arco pela direita
                const x1 = x(a.col) + W;
                const y1 = y(a.lin) + H / 2;
                const y2 = y(b.lin) + H / 2;
                d = `M${x1},${y1} C${x1 + GX * 0.8},${y1} ${x1 + GX * 0.8},${y2} ${x1},${y2}`;
              } else {
                const x1 = x(a.col) + W;
                const y1 = y(a.lin) + H / 2;
                const x2 = x(b.col);
                const y2 = y(b.lin) + H / 2;
                const m = (x1 + x2) / 2;
                d = `M${x1},${y1} C${m},${y1} ${m},${y2} ${x2 - 1},${y2}`;
              }
              return (
                <path
                  key={`${de}>${para}${co ? "c" : ""}`}
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={on && destaque ? 2 : 1.2}
                  strokeDasharray={co ? "5 4" : undefined}
                  markerEnd="url(#seta)"
                  opacity={on ? (destaque ? 1 : 0.55) : 0.1}
                  className={on && destaque ? "text-foreground" : undefined}
                />
              );
            })}
          </g>
          {nos.map((n) => {
            const p = pos.get(n.code)!;
            const it = g.itens.get(n.code)!;
            const [l1, l2] = duasLinhas(it.name);
            const m = marcas[n.code];
            const cor = m === "feita" ? "var(--green)" : m === "cursando" ? "var(--cursando)" : m === "quero" ? "var(--hl)" : null;
            const fill = cor ? `color-mix(in oklab, ${cor} ${m === "quero" ? 22 : 28}%, var(--card))` : "var(--card)";
            const stroke = cor ?? (liberada(n.code) ? "var(--foreground)" : "var(--border)");
            const sw = liberada(n.code) && !m ? 2 : n.code === sel2 ? 2.5 : 1;
            const estado = m === "feita" ? ", paga" : m === "cursando" ? ", estou pagando" : m === "quero" ? ", quero pagar" : liberada(n.code) ? ", já posso pagar" : "";
            return (
              <g
                key={n.code}
                transform={`translate(${x(p.col)},${y(p.lin)})`}
                opacity={aceso(n.code) ? 1 : 0.25}
                onClick={() => setSel((s) => (s === n.code ? null : n.code))}
                role="button"
                tabIndex={0}
                aria-label={`${it.name}, ${n.code}${estado}`}
                aria-pressed={n.code === sel2}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSel((s) => (s === n.code ? null : n.code))}
                data-no={n.code}
                className="cursor-pointer outline-none"
              >
                <rect width={W} height={H} rx={5} fill={fill} stroke={n.code === sel2 ? "var(--red)" : stroke} strokeWidth={sw} strokeDasharray={it.obrigatoria ? undefined : "4 3"} />
                <text x={7} y={13} fontSize={10} className="fill-muted-foreground font-mono">
                  {n.code} · {it.ch} h{it.nivel ? ` · ${it.nivel}º` : ""}
                </text>
                <text x={7} y={27} fontSize={11.5} className="fill-foreground" fontWeight={500}>
                  {l1}
                </text>
                {l2 && (
                  <text x={7} y={40} fontSize={11.5} className="fill-foreground" fontWeight={500}>
                    {l2}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <p className="text-xs text-muted-foreground">
        {nos.length} matérias. Contorno cheio = obrigatória, tracejado = optativa. Arraste para o lado para ver as colunas seguintes.
      </p>

      {sel2 && (
        <section className="space-y-3 rounded-lg border bg-card p-3" aria-live="polite" data-selecionada={sel2}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold leading-snug">{g.itens.get(sel2)!.name}</h3>
              <p className="font-mono text-xs text-muted-foreground">
                {sel2} · {g.itens.get(sel2)!.ch} h · precisa de {destaque!.antes.size} · libera {destaque!.depois.size}
              </p>
            </div>
            <MarcaBotoes item={g.itens.get(sel2)!} marca={marcas[sel2]} />
          </div>
          <Detalhe g={g} code={sel2} marcas={marcas} />
        </section>
      )}
    </div>
  );
}
