"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { SyntaxIssue } from "@/lib/lua-harness";
import { checarSintaxe } from "@/lib/runner";
import { cn } from "@/lib/utils";
import { colorir, LIBS, sugestoes, traduzir, type Item, type Tipo } from "@/lib/lua-editor";

// Editor de Lua sem biblioteca: um <textarea> transparente por cima de um <pre> colorido, com
// Tab que indenta, Enter que mantém a indentação, sugestões no estilo do VS Code e erro de sintaxe
// enquanto digita (o código só é compilado num worker, nunca executado).

const COR: Record<Tipo, string> = {
  kw: "text-[var(--lua-kw)] font-semibold",
  str: "text-[var(--lua-str)]",
  num: "text-[var(--lua-num)]",
  com: "text-[var(--lua-com)] italic",
  lib: "text-[var(--lua-lib)]",
  txt: "",
};

const LH = 20; // line-height em px (leading-5)
const PAD_Y = 12;
const PAD_X = 48; // espaço do número da linha

/** Insere texto como se fosse digitado: mantém o Ctrl+Z do navegador. */
function inserir(ta: HTMLTextAreaElement, texto: string, de = ta.selectionStart, ate = ta.selectionEnd) {
  ta.focus();
  ta.setSelectionRange(de, ate);
  if (!document.execCommand("insertText", false, texto)) {
    ta.setRangeText(texto, de, ate, "end");
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

export function LuaEditor({ value, onChange, campos = [], defs = "" }: { value: string; onChange: (v: string) => void; campos?: string[]; defs?: string }) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const pre = useRef<HTMLPreElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const medida = useRef<HTMLSpanElement>(null);
  const [cw, setCw] = useState(7.8);
  const [scroll, setScroll] = useState({ top: 0, left: 0 });
  const [menu, setMenu] = useState<{ inicio: number; itens: Item[]; i: number; pos: number } | null>(null);
  const [erro, setErro] = useState<SyntaxIssue | null>(null);
  const linhas = useMemo(() => colorir(value), [value]);

  useLayoutEffect(() => {
    if (medida.current) setCw(medida.current.getBoundingClientRect().width / 20);
  }, []);

  // erro de sintaxe, 400 ms depois da última tecla; resposta velha é descartada
  useEffect(() => {
    let vivo = true;
    if (!value.trim()) {
      setErro(null);
      return;
    }
    const t = setTimeout(() => checarSintaxe(value).then((r) => vivo && setErro(r)), 400);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [value]);

  const abrir = (forcar = false) => {
    const el = ta.current;
    if (!el || el.selectionStart !== el.selectionEnd) return setMenu(null);
    const s = sugestoes(el.value, el.selectionStart, campos, forcar, defs);
    setMenu(s ? { ...s, i: 0, pos: el.selectionStart } : null);
  };

  const aceitar = (item: Item) => {
    const el = ta.current;
    if (!el || !menu) return;
    inserir(el, item.nome, menu.inicio, el.selectionStart);
    setMenu(null);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const v = el.value;
    const ini = el.selectionStart;
    const fim = el.selectionEnd;
    if (menu) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const d = e.key === "ArrowDown" ? 1 : -1;
        setMenu({ ...menu, i: (menu.i + d + menu.itens.length) % menu.itens.length });
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        aceitar(menu.itens[menu.i]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setMenu(null);
        return;
      }
    }
    if (e.key === " " && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      abrir(true);
      return;
    }
    if (e.key === "Escape") {
      el.blur(); // sai do editor; o próximo Tab vai para o botão seguinte
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const ls = v.lastIndexOf("\n", ini - 1) + 1;
      if (ini === fim && !e.shiftKey) return inserir(el, "  ");
      const le = fim > ini && v[fim - 1] === "\n" ? fim - 1 : fim;
      const bloco = v.slice(ls, le);
      const novo = e.shiftKey ? bloco.replace(/^ {1,2}/gm, "") : bloco.replace(/^/gm, "  ");
      inserir(el, novo, ls, le);
      if (ini === fim) {
        const p = Math.max(ls, ini + (novo.length - bloco.length));
        el.setSelectionRange(p, p);
      } else el.setSelectionRange(ls, ls + novo.length);
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && ini === fim) {
      e.preventDefault();
      const linha = v.slice(v.lastIndexOf("\n", ini - 1) + 1, ini);
      const ind = linha.match(/^[ \t]*/)![0];
      const sem = linha.replace(/--.*$/, "").trimEnd();
      const abre = /\b(then|do|else|repeat)$/.test(sem) || /\bfunction\b.*\)$/.test(sem) || /[{(]$/.test(sem);
      inserir(el, "\n" + ind + (abre ? "  " : ""));
      return;
    }
    // ao fechar um bloco (end, else, until), volta a indentação para a do bloco
    if (/^[a-z]$/.test(e.key) && ini === fim && !e.ctrlKey && !e.metaKey && (v[ini] === undefined || v[ini] === "\n")) {
      const ls = v.lastIndexOf("\n", ini - 1) + 1;
      const m = (v.slice(ls, ini) + e.key).match(/^( *)(end|else|until)$/);
      if (m) {
        const ant = v.slice(0, Math.max(0, ls - 1)).split("\n").reverse().find((l) => l.trim());
        if (ant !== undefined) {
          const indAnt = ant.match(/^ */)![0].length;
          const s = ant.replace(/--.*$/, "").trimEnd();
          const abriu = /\b(then|do|else|repeat)$/.test(s) || /\bfunction\b.*\)$/.test(s);
          const alvo = abriu ? indAnt : indAnt - 2;
          if (alvo >= 0 && alvo < m[1].length) {
            e.preventDefault();
            inserir(el, " ".repeat(alvo) + m[2], ls, ini);
          }
        }
      }
    }
  };

  // onde desenhar a caixa de sugestões: na linha de baixo do cursor, alinhada ao começo da palavra
  const caixa = (() => {
    if (!menu) return null;
    const antes = value.slice(0, menu.inicio);
    const lin = antes.split("\n").length - 1;
    const col = antes.length - antes.lastIndexOf("\n") - 1;
    return { top: PAD_Y + (lin + 1) * LH - scroll.top + 2, left: Math.max(4, PAD_X + col * cw - scroll.left) };
  })();

  const nLinhas = linhas.length;
  return (
    <div className="space-y-1.5">
      <div className="relative rounded-xl border bg-muted/30 font-mono text-[13px] leading-5 [tab-size:2]">
        <span ref={medida} aria-hidden className="invisible absolute whitespace-pre">
          {"0".repeat(20)}
        </span>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-10 overflow-hidden border-r border-border/60 text-right text-muted-foreground/70 select-none">
          <div ref={gutter} style={{ transform: `translateY(${PAD_Y - scroll.top}px)` }}>
            {linhas.map((_, i) => (
              <div key={i} className={cn("pr-2", erro?.line === i + 1 && "font-semibold text-bad")}>
                {i + 1}
              </div>
            ))}
          </div>
        </div>
        <pre
          ref={pre}
          aria-hidden
          className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre"
          style={{ padding: `${PAD_Y}px 12px ${PAD_Y}px ${PAD_X}px` }}
        >
          <div style={{ transform: `translate(${-scroll.left}px, ${-scroll.top}px)` }}>
            {linhas.map((ln, i) => (
              <div key={i} className={cn(erro?.line === i + 1 && "bg-bad/15 underline decoration-[var(--bad)] decoration-wavy underline-offset-4")} data-linha-erro={erro?.line === i + 1 || undefined}>
                {ln.length ? ln.map((tk, j) => (tk.t === "txt" ? tk.s : <span key={j} className={COR[tk.t]}>{tk.s}</span>)) : " "}
              </div>
            ))}
          </div>
        </pre>
        <textarea
          ref={ta}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            requestAnimationFrame(() => abrir());
          }}
          onKeyDown={onKeyDown}
          onClick={() => setMenu(null)}
          onBlur={() => setMenu(null)}
          onScroll={(e) => setScroll({ top: e.currentTarget.scrollTop, left: e.currentTarget.scrollLeft })}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          wrap="off"
          aria-label="Editor de código Lua"
          aria-autocomplete="list"
          aria-expanded={!!menu}
          aria-controls="lua-sugestoes"
          aria-activedescendant={menu ? `lua-sug-${menu.i}` : undefined}
          aria-invalid={!!erro}
          rows={Math.min(22, Math.max(8, nLinhas + 1))}
          className="relative block w-full resize-y bg-transparent text-transparent caret-foreground outline-none selection:bg-primary/25 selection:text-transparent"
          style={{ padding: `${PAD_Y}px 12px ${PAD_Y}px ${PAD_X}px`, lineHeight: `${LH}px` }}
        />
        {menu && caixa && (
          <ul
            id="lua-sugestoes"
            role="listbox"
            aria-label="Sugestões"
            className="absolute z-30 max-h-60 w-max max-w-[min(22rem,90%)] overflow-auto rounded-lg border bg-popover py-1 font-mono text-xs shadow-lg"
            style={{ top: caixa.top, left: caixa.left }}
            data-sugestoes
          >
            {menu.itens.map((it, i) => (
              <li
                key={it.nome}
                id={`lua-sug-${i}`}
                role="option"
                aria-selected={i === menu.i}
                onPointerDown={(e) => {
                  e.preventDefault(); // não tira o foco do editor
                  aceitar(it);
                }}
                className={cn("flex min-h-8 cursor-pointer items-baseline gap-3 px-2 py-1", i === menu.i && "bg-accent")}
              >
                <span className={cn(it.tipo === "palavra" && COR.kw, (it.tipo === "biblioteca" || it.tipo === "função" || LIBS[it.tipo]) && COR.lib)}>{it.nome}</span>
                <span className="ml-auto truncate font-sans text-[11px] text-muted-foreground">{it.detalhe ?? it.tipo}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 text-xs">
        {erro ? (
          <p className="font-medium text-bad" role="status" data-erro-sintaxe>
            {erro.line ? `Linha ${erro.line}: ` : ""}
            {traduzir(erro.msg)}
          </p>
        ) : (
          <p className="text-muted-foreground" role="status">
            {value.trim() ? "Sem erro de sintaxe." : ""}
          </p>
        )}
        <p className="text-muted-foreground">Tab indenta · Ctrl+Espaço sugere · Esc sai do editor</p>
      </div>
    </div>
  );
}
