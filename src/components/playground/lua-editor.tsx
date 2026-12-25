"use client";
import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import type { SyntaxIssue } from "@/lib/lua-harness";
import { checarSintaxe } from "@/lib/runner";
import { cn } from "@/lib/utils";
import { avisos as calcularAvisos, colorir, LIBS, sobre, sugestoes, traduzir, type Aviso, type Item, type Sobre } from "@/lib/lua-editor";
import type { BibliotecaDoc } from "@/lib/ect-doc";
import { COR_LUA as COR } from "./cores-lua";

// Editor de Lua sem biblioteca: um <textarea> transparente por cima de um <pre> colorido, com
// Tab que indenta, Enter que mantém a indentação, sugestões no estilo do VS Code, caixa com o tipo
// ao parar o mouse num nome e erro de sintaxe enquanto digita (o código só é compilado num worker,
// nunca executado).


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

const SEM_LIBS: BibliotecaDoc[] = [];
// o que mais se usa em Lua e o teclado do celular esconde na segunda ou na terceira tela
const TECLAS: [string, string][] = [["  ", "Tab"], ["{", "{"], ["}", "}"], ["(", "("], [")", ")"], ["=", "="], [", ", ","], [".", "."], ["\"", "\""], ["-", "-"], ["*", "*"], ["/", "/"], ["[", "["], ["]", "]"], [" .. ", ".."], ["#", "#"], [" -- ", "--"]];

export interface LuaEditorApi {
  /** Põe uma linha nova embaixo da linha do cursor, como se fosse digitada (o Ctrl+Z desfaz), e deixa o cursor no fim dela. */
  inserirLinha(texto: string): void;
  /** Leva o cursor para uma linha. */
  irPara(linha: number): void;
}

interface Props {
  value: string;
  onChange: (v: string) => void;
  campos?: string[];
  defs?: string;
  /** bibliotecas do playground */
  libs?: BibliotecaDoc[];
  ref?: Ref<LuaEditorApi>;
}

export function LuaEditor({ value, onChange, campos = [], defs = "", libs = SEM_LIBS, ref }: Props) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const jaEntrou = useRef(false); // antes do primeiro foco o cursor está na primeira letra: a linha nova vai para o fim
  useImperativeHandle(ref, () => ({
    inserirLinha(texto) {
      const el = ta.current;
      if (!el) return;
      const v = el.value;
      const p = jaEntrou.current ? el.selectionStart : v.trimEnd().length;
      const fim = v.indexOf("\n", p) < 0 ? v.length : v.indexOf("\n", p);
      inserir(el, (v.trim() ? "\n" : "") + texto, fim, fim);
      el.scrollIntoView({ block: "nearest" });
    },
    irPara(linha) {
      const el = ta.current;
      if (!el) return;
      const p = el.value.split("\n").slice(0, linha - 1).reduce((n, l) => n + l.length + 1, 0);
      el.focus();
      el.setSelectionRange(p, p);
      el.scrollTop = Math.max(0, (linha - 5) * LH);
      el.scrollIntoView({ block: "nearest" });
    },
  }), []);
  const pre = useRef<HTMLPreElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const medida = useRef<HTMLSpanElement>(null);
  const [cw, setCw] = useState(7.8);
  const [scroll, setScroll] = useState({ top: 0, left: 0 });
  const [menu, setMenu] = useState<{ inicio: number; itens: Item[]; i: number; pos: number } | null>(null);
  const [erro, setErro] = useState<SyntaxIssue | null>(null);
  const [info, setInfo] = useState<(Sobre & { aviso?: string }) | null>(null);
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const espera = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const linhas = useMemo(() => colorir(value, libs), [value, libs]);
  const [escreveu, setEscreveu] = useState(false); // a fileira de símbolos aparece no primeiro toque no editor e fica: sumir ao sair moveria o botão que a pessoa está tocando

  useLayoutEffect(() => {
    if (medida.current) setCw(medida.current.getBoundingClientRect().width / 20);
  }, []);

  // erro de sintaxe e avisos, 400 ms depois da última tecla (não avisa da palavra pela metade); resposta velha é descartada
  useEffect(() => {
    let vivo = true;
    if (!value.trim()) {
      setErro(null);
      setAvisos([]);
      return;
    }
    const t = setTimeout(() => {
      setAvisos(calcularAvisos(value, defs, libs));
      checarSintaxe(value).then((r) => vivo && setErro(r));
    }, 400);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [value, defs, libs]);

  // linha e coluna de uma posição do código
  const lc = (pos: number) => {
    const antes = value.slice(0, pos);
    return { lin: antes.split("\n").length - 1, col: antes.length - antes.lastIndexOf("\n") - 1 };
  };
  const linhasComAviso = new Set(avisos.map((a) => lc(a.inicio).lin + 1));

  const abrir = (forcar = false) => {
    const el = ta.current;
    if (!el || el.selectionStart !== el.selectionEnd) return setMenu(null);
    const s = sugestoes(el.value, el.selectionStart, campos, forcar, defs, libs);
    setMenu(s ? { ...s, i: 0, pos: el.selectionStart } : null);
  };

  const aceitar = (item: Item) => {
    const el = ta.current;
    if (!el || !menu) return;
    inserir(el, item.insere ?? item.nome, menu.inicio, el.selectionStart);
    setMenu(null);
  };

  // mouse parado num nome por 300 ms: caixa com o que ele é (tipo, campos, o que a função faz)
  const fecharInfo = () => {
    clearTimeout(espera.current);
    setInfo(null);
  };
  const onPointerMove = (e: PointerEvent<HTMLTextAreaElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const lin = Math.floor((e.clientY - r.top + el.scrollTop - PAD_Y) / LH);
    const col = Math.floor((e.clientX - r.left + el.scrollLeft - PAD_X) / cw);
    const ls = value.split("\n");
    let pos = -1;
    if (lin >= 0 && lin < ls.length && col >= 0 && col < ls[lin].length) pos = ls.slice(0, lin).reduce((n, l) => n + l.length + 1, 0) + col;
    if (info && pos >= info.inicio && pos < info.fim) return; // ainda no mesmo nome
    clearTimeout(espera.current);
    if (info) setInfo(null);
    if (pos < 0) return;
    espera.current = setTimeout(() => {
      const s = sobre(value, pos, defs, libs);
      const av = avisos.find((a) => pos >= a.inicio && pos < a.fim);
      setInfo(av ? { ...(s ?? { inicio: av.inicio, fim: av.fim, titulo: "" }), aviso: av.msg } : s);
    }, 300);
  };
  useEffect(() => () => clearTimeout(espera.current), []);

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    fecharInfo();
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
      if ((e.key === "Enter" && !e.ctrlKey && !e.metaKey) || e.key === "Tab") {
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
    if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey && ini === fim) {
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

  // Onde desenhar uma caixa presa a uma posição do código: logo embaixo da linha (pode passar da
  // borda do editor), ou em cima dela só se embaixo ela sairia da tela. null se a linha rolou para fora.
  const ancora = (pos: number, altura: number) => {
    const antes = value.slice(0, pos);
    const lin = antes.split("\n").length - 1;
    const col = antes.length - antes.lastIndexOf("\n") - 1;
    const alto = ta.current?.clientHeight ?? 0;
    const topo = PAD_Y + lin * LH - scroll.top; // topo da linha, dentro do editor
    if (topo < -LH / 2 || topo > alto - LH / 2) return null;
    const naTela = (ta.current?.getBoundingClientRect().top ?? 0) + topo; // topo da linha na janela
    const embaixo = typeof window === "undefined" || naTela + LH + altura < window.innerHeight || naTela - altura < 0;
    // não passa da borda direita: se sobra pouco espaço, a caixa anda para a esquerda
    const largura = ta.current?.clientWidth ?? 9999;
    const left = Math.max(4, Math.min(PAD_X + col * cw - scroll.left, largura - 186));
    const maxWidth = Math.min(384, largura - left - 6);
    return embaixo ? { top: topo + LH + 2, left, maxWidth } : { bottom: `calc(100% - ${topo - 2}px)`, left, maxWidth };
  };
  // a caixa de sugestões segue o cursor: na linha em que se escreve, na coluna do cursor
  const caixa = menu ? ancora(menu.pos, Math.min(menu.itens.length, 8) * 32 + 10) : null;

  const caixaInfo = info && !menu ? ancora(info.inicio, 48 + Math.min(info.campos?.length ?? 0, 10) * 18) : null;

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
              <div key={i} className={cn("pr-2", erro?.line === i + 1 ? "font-semibold text-bad" : linhasComAviso.has(i + 1) && "font-semibold text-[var(--lua-num)]")}>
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
          <div className="relative" style={{ transform: `translate(${-scroll.left}px, ${-scroll.top}px)` }}>
            {avisos.map((a, i) => {
              const { lin, col } = lc(a.inicio);
              return (
                <span
                  key={`av${i}`}
                  data-aviso-trecho
                  className="absolute text-transparent underline decoration-[var(--lua-num)] decoration-wavy decoration-from-font underline-offset-2"
                  style={{ top: lin * LH, left: col * cw }}
                >
                  {value.slice(a.inicio, a.fim)}
                </span>
              );
            })}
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
          onSelect={() => {
            // o cursor andou (setas, Home, End, seleção): a caixa vai junto, ou fecha se saiu da palavra
            if (menu && ta.current?.selectionStart !== menu.pos) abrir();
          }}
          onClick={() => {
            setMenu(null);
            fecharInfo();
          }}
          onFocus={() => {
            jaEntrou.current = true;
            setEscreveu(true);
          }}
          onBlur={() => setMenu(null)}
          onPointerMove={onPointerMove}
          onPointerLeave={fecharInfo}
          onScroll={(e) => setScroll({ top: e.currentTarget.scrollTop, left: e.currentTarget.scrollLeft })}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          wrap="off"
          aria-label="Editor de código Lua"
          aria-autocomplete="list"
          aria-controls={menu ? "lua-sugestoes" : undefined}
          aria-activedescendant={menu ? `lua-sug-${menu.i}` : undefined}
          aria-invalid={!!erro}
          rows={Math.min(22, Math.max(8, nLinhas + 1))}
          className="relative block w-full resize-y bg-transparent text-transparent caret-foreground outline-none selection:bg-primary/25 selection:text-transparent"
          style={{ padding: `${PAD_Y}px 12px ${PAD_Y}px ${PAD_X}px`, lineHeight: `${LH}px` }}
        />
        {info && caixaInfo && (
          <div
            role="tooltip"
            data-sobre
            className="pointer-events-none absolute z-20 w-max rounded-lg border bg-popover px-2.5 py-1.5 text-xs shadow-lg"
            style={caixaInfo}
          >
            {info.aviso && <p className="mb-1 font-medium text-[var(--lua-num)]">⚠ {info.aviso}</p>}
            {info.titulo && <p className="font-mono font-semibold">{info.titulo}</p>}
            {info.texto && <p className="mt-0.5 text-muted-foreground">{info.texto}</p>}
            {info.campos?.length ? (
              <ul className="mt-1 space-y-0.5 font-mono">
                {info.campos.slice(0, 10).map((c) => (
                  <li key={c.nome}>
                    {c.nome}
                    {c.opcional ? "?" : ""}: <span className="text-[var(--lua-typ)]">{c.tipo}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        )}
        {menu && caixa && (
          <ul
            id="lua-sugestoes"
            role="listbox"
            aria-label="Sugestões"
            className="absolute z-30 max-h-60 w-max overflow-auto rounded-lg border bg-popover py-1 font-mono text-xs shadow-lg"
            style={caixa}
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
                <span className={cn(it.tipo === "palavra" && COR.kw, (it.tipo === "biblioteca" || it.tipo === "função" || LIBS[it.tipo] || libs.some((l) => l.nome === it.tipo)) && COR.lib)}>{it.nome}</span>
                <span className="ml-auto truncate font-sans text-[11px] text-muted-foreground">{it.detalhe ?? it.tipo}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {escreveu && (
        <div className="hidden gap-1 overflow-x-auto pb-1 pointer-coarse:flex" data-teclas>
          {TECLAS.map(([texto, nome]) => (
            <button
              key={nome}
              type="button"
              tabIndex={-1}
              aria-label={`Inserir ${nome}`}
              onPointerDown={(e) => e.preventDefault()} // os dois: o editor continua com o foco, e o teclado do celular, aberto
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => ta.current && inserir(ta.current, texto)}
              className="h-10 min-w-10 shrink-0 rounded-md border bg-card px-2 font-mono text-sm active:bg-accent"
            >
              {nome}
            </button>
          ))}
        </div>
      )}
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
        {avisos.length > 0 && (
          <ul className="w-full space-y-0.5 text-[var(--lua-num)]" data-avisos>
            {avisos.slice(0, 4).map((a, i) => (
              <li key={i}>
                ⚠ Linha {lc(a.inicio).lin + 1}: {a.msg}
              </li>
            ))}
            {avisos.length > 4 && <li>e mais {avisos.length - 4} aviso{avisos.length > 5 ? "s" : ""}</li>}
          </ul>
        )}
        <p className="text-muted-foreground pointer-coarse:hidden">Tab indenta · Ctrl+Espaço sugere · mouse em cima de um nome mostra o tipo · Esc sai do editor</p>
      </div>
    </div>
  );
}
