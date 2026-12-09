"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, List, NotebookPen, Proportions } from "lucide-react";

export interface PaginaLivro {
  id: string;
  /** Cabeçalho corrido, no alto da página: parte e tópico. */
  corrido: string;
  conteudo: React.ReactNode;
  /** Rola dentro da folha em vez de continuar na folha seguinte: simulação e mapa mental não podem ser cortados. */
  rolagem?: boolean;
}

/** Acha a página pelo id do #hash; um id incompleto, como "quimica", cai na primeira página dele. */
function indiceDo(paginas: PaginaLivro[], hash: string): number {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  if (!id) return 0;
  const exato = paginas.findIndex((p) => p.id === id);
  if (exato >= 0) return exato;
  const dentro = paginas.findIndex((p) => p.id.startsWith(id + "/"));
  return dentro >= 0 ? dentro : 0;
}

// O que recebe a seta do teclado ou o arrasto por conta própria: não vira troca de página. Fórmula larga e código
// rolam para o lado dentro da própria caixa.
const INTERATIVO = "input, textarea, select, button, a, svg, canvas, [role=slider], [contenteditable=true], .formula, pre";

// Formato da folha: largura ÷ altura. "Tela" ocupa todo o espaço livre, mas também não muda de uma página para outra.
const FORMATOS = [
  { id: "a4", nome: "A4 em pé", r: 210 / 297 },
  { id: "livro", nome: "Livro, 2 por 3", r: 2 / 3 },
  { id: "quadrado", nome: "Quadrada", r: 1 },
  { id: "a4deitada", nome: "A4 deitada", r: 297 / 210 },
  { id: "tela", nome: "Tela inteira", r: 0 },
] as const;
type FormatoId = (typeof FORMATOS)[number]["id"];

const VIRADA_MS = 420;
const LARGURA_COLUNA_MIN = 34 * 16; // folha larga o bastante para duas colunas de 34rem mostra as duas lado a lado
const ALTURA_MIN = 320;

/** Desenho do formato no menu: um retângulo com a proporção da folha. */
function Miniatura({ r }: { r: number }) {
  const w = r === 0 ? 16 : r >= 1 ? 16 : 16 * r;
  const h = r === 0 ? 12 : r >= 1 ? 16 / r : 16;
  return (
    <span className="flex size-5 shrink-0 items-center justify-center" aria-hidden>
      <span className={r === 0 ? "rounded-[2px] border border-dashed border-current" : "rounded-[2px] border border-current"} style={{ width: w, height: h }} />
    </span>
  );
}

/** Menu discreto do formato da folha: um ícone pequeno que abre a lista e fecha sozinho. */
function MenuFormato({ formato, onChange }: { formato: FormatoId; onChange: (f: FormatoId) => void }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => raiz.current && !raiz.current.contains(e.target as Node) && setAberto(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);
  return (
    <div ref={raiz} className="relative shrink-0">
      <button
        type="button"
        aria-label="Formato da folha"
        aria-expanded={aberto}
        onClick={() => setAberto((x) => !x)}
        className="flex size-7 items-center justify-center rounded-md text-muted-foreground/60 transition-colors hover:bg-accent hover:text-foreground aria-expanded:bg-accent aria-expanded:text-foreground"
        data-acao="formato"
      >
        <Proportions className="size-4" />
      </button>
      {aberto && (
        <div
          role="radiogroup"
          aria-label="Formato da folha"
          className="absolute right-0 top-8 z-40 w-44 rounded-md border bg-card p-1 text-sm shadow-md"
          data-menu-formato
        >
          {FORMATOS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={formato === f.id}
              onClick={() => {
                onChange(f.id);
                setAberto(false);
              }}
              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-accent aria-checked:font-semibold"
              data-formato={f.id}
            >
              <Miniatura r={f.r} />
              {f.nome}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Leitor do modo livro: uma página por vez, numa folha de tamanho fixo. O tamanho sai do formato escolhido e do
 * espaço livre na tela, e não muda de uma página para outra. Uma página que não cabe continua na folha seguinte,
 * como num livro: o conteúdo corre em colunas da altura da folha e a seta mostra uma folha por vez. Simulação e
 * mapa mental rolam dentro da folha. Só a página aberta fica montada, então as simulações das outras não rodam.
 * A página atual vive no #hash e em nada mais; a folha dentro dela, só na memória.
 */
export function LeitorLivro({ paginas }: { paginas: PaginaLivro[] }) {
  const [i, setI] = useState(0);
  const [k, setK] = useState(0); // folha dentro da página
  const [n, setN] = useState(1); // folhas da página
  const [formato, setFormato] = useState<FormatoId>("a4");
  const [tam, setTam] = useState<{ w: number; h: number } | null>(null);
  const [altura, setAltura] = useState<number | null>(null); // espaço livre: a folha fica no meio dele e a barra, no pé da tela
  const [rolar, setRolar] = useState(false);
  const [largura, setLargura] = useState(0); // largura medida da caixa de texto, que dá o passo exato entre folhas
  const total = paginas.length;

  const area = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const folha = useRef<HTMLElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const fluxo = useRef<HTMLDivElement>(null);
  const camada = useRef<HTMLDivElement>(null);
  const irParaFim = useRef(false); // voltou da página seguinte: abre na última folha
  const virada = useRef<{ clone: HTMLElement; dir: number } | null>(null);
  const animacoes = useRef<Animation[]>([]);

  // abre na página do link e acompanha os links do sumário, que só trocam o #hash
  useEffect(() => {
    const ler = () => {
      setI(indiceDo(paginas, location.hash));
      setK(0);
    };
    ler();
    window.addEventListener("hashchange", ler);
    return () => window.removeEventListener("hashchange", ler);
  }, [paginas]);

  // a URL sempre aponta para a página aberta
  useEffect(() => {
    const id = paginas[i]?.id;
    if (id && decodeURIComponent(location.hash.slice(1)) !== id) history.replaceState(null, "", `#${id}`);
  }, [i, paginas]);

  // tamanho da folha: o maior retângulo do formato que cabe entre o topo do leitor e a barra de baixo
  useLayoutEffect(() => {
    const medir = () => {
      const a = area.current;
      if (!a) return;
      const W = a.clientWidth;
      const topo = a.getBoundingClientRect().top + window.scrollY;
      const H = Math.max(ALTURA_MIN, window.innerHeight - topo - (nav.current?.offsetHeight ?? 60) - 16);
      setAltura(Math.floor(H));
      const r = FORMATOS.find((f) => f.id === formato)!.r;
      if (!r) return setTam({ w: Math.floor(W), h: Math.floor(H) });
      const w = Math.min(W, H * r);
      setTam({ w: Math.floor(w), h: Math.floor(w / r) });
    };
    medir();
    const ro = new ResizeObserver(medir);
    if (area.current) ro.observe(area.current);
    window.addEventListener("resize", medir);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, [formato]);

  // geometria das colunas, que depende só do tamanho da folha
  const pad = tam ? Math.round(Math.min(44, Math.max(14, tam.w * 0.055))) : 16;
  const interno = tam ? { w: tam.w - 2 * pad, h: tam.h - 2 * pad } : null;
  const gap = 2 * pad;
  const duas = !!interno && interno.w >= 2 * LARGURA_COLUNA_MIN + gap;
  // passo entre folhas = largura real da caixa + vão. Medida, não calculada: a borda da folha tira 2 px que a conta
  // não vê, e 2 px a mais por folha cortavam a primeira letra de cada linha da segunda folha em diante
  const passo = (largura || interno?.w || 0) + gap;

  // quantas folhas a página ocupa; refaz quando o conteúdo cresce, como a resposta do quiz ou a resolução aberta, ou a fonte chega
  const contar = useCallback(() => {
    const f = fluxo.current;
    if (!f || !interno) return;
    const cw = caixa.current?.clientWidth ?? 0;
    if (cw && cw !== largura) return setLargura(cw); // conta de novo com o passo certo
    const p = paginas[i];
    // figura maior que a folha não pode ser cortada entre colunas: a página passa a rolar dentro da folha
    const alta = [...f.querySelectorAll("svg, canvas, img, table")].some((el) => el.getBoundingClientRect().height > interno.h + 1);
    const r = !!p?.rolagem || alta;
    // o DOM ainda está no modo da página anterior: troca o modo primeiro e conta na próxima passada
    if (r !== rolar) return setRolar(r);
    const m = r ? 1 : Math.max(1, Math.ceil((f.scrollWidth + gap) / passo - 0.02));
    setN(m);
    // voltou da página seguinte: abre na última folha desta; senão, não deixa a folha passar do fim
    if (irParaFim.current && !r) {
      irParaFim.current = false;
      setK(m - 1);
    } else setK((x) => Math.min(x, m - 1));
  }, [i, paginas, rolar, largura, interno?.w, interno?.h, gap, passo]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    contar();
    const f = fluxo.current;
    if (!f) return;
    const mo = new MutationObserver(() => contar());
    mo.observe(f, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["open", "hidden", "data-state", "aria-expanded"] });
    document.fonts?.ready.then(() => contar());
    return () => mo.disconnect();
  }, [contar, rolar]);

  // virada: a folha de antes vira um clone parado; na ida ele gira para a esquerda por cima da nova, na volta a nova
  // gira de volta por cima dele. O clone não tem React, id, foco nem toque.
  const prepararVirada = (dir: number) => {
    animacoes.current.forEach((a) => a.finish());
    animacoes.current = [];
    if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fo = folha.current;
    const ca = camada.current;
    if (!fo || !ca) return;
    ca.replaceChildren();
    const clone = fo.cloneNode(true) as HTMLElement;
    clone.removeAttribute("data-pagina");
    clone.removeAttribute("aria-label");
    clone.setAttribute("aria-hidden", "true");
    clone.setAttribute("inert", "");
    clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    Object.assign(clone.style, { position: "absolute", inset: "0", margin: "0", pointerEvents: "none" });
    clone.dataset.virando = "";
    ca.appendChild(clone);
    virada.current = { clone, dir };
  };

  useLayoutEffect(() => {
    const v = virada.current;
    virada.current = null;
    const ca = camada.current;
    const fo = folha.current;
    if (!v || !ca || !fo) return;
    const ease = "cubic-bezier(.35,.55,.3,1)";
    const sombra = document.createElement("div");
    Object.assign(sombra.style, { position: "absolute", inset: "0", pointerEvents: "none", borderRadius: "inherit", background: "linear-gradient(to left, rgba(0,0,0,.28), rgba(0,0,0,0) 70%)" });
    const fim = () => {
      ca.replaceChildren();
      ca.style.zIndex = "";
      fo.style.zIndex = "";
    };
    if (v.dir > 0) {
      // ida: a folha velha, por cima, gira na lombada da esquerda até ficar de lado e some
      ca.style.zIndex = "2";
      v.clone.appendChild(sombra);
      const a = v.clone.animate([{ transform: "perspective(1800px) rotateY(0deg)" }, { transform: "perspective(1800px) rotateY(-92deg)" }], { duration: VIRADA_MS, easing: ease, fill: "forwards" });
      const b = sombra.animate([{ opacity: 0 }, { opacity: 1 }], { duration: VIRADA_MS, easing: ease, fill: "forwards" });
      a.onfinish = fim;
      animacoes.current = [a, b];
    } else {
      // volta: a velha fica parada embaixo e a nova vem girando da lombada até deitar por cima dela
      ca.style.zIndex = "0";
      fo.style.zIndex = "1";
      fo.appendChild(sombra);
      const a = fo.animate([{ transform: "perspective(1800px) rotateY(-92deg)" }, { transform: "perspective(1800px) rotateY(0deg)" }], { duration: VIRADA_MS, easing: ease });
      const b = sombra.animate([{ opacity: 1 }, { opacity: 0 }], { duration: VIRADA_MS, easing: ease, fill: "forwards" });
      a.onfinish = () => {
        sombra.remove();
        fim();
      };
      animacoes.current = [a, b];
    }
  }, [i, k]);

  const virar = useCallback(
    (dir: number) => {
      // a folha foi medida para caber com a janela no topo: virar volta para lá, como o leitor antigo fazia
      if (window.scrollY > 0) window.scrollTo({ top: 0 });
      if (dir > 0) {
        if (k < n - 1) {
          prepararVirada(1);
          setK(k + 1);
        } else if (i < total - 1) {
          prepararVirada(1);
          setI(i + 1);
          setK(0);
        }
      } else if (k > 0) {
        prepararVirada(-1);
        setK(k - 1);
      } else if (i > 0) {
        prepararVirada(-1);
        irParaFim.current = true;
        setI(i - 1);
        setK(0);
      }
    },
    [i, k, n, total],
  );

  // setas do teclado, fora de campos e controles
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest?.(INTERATIVO)) return;
      if (e.key === "ArrowRight") virar(1);
      else if (e.key === "ArrowLeft") virar(-1);
      else return;
      e.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [virar]);

  // foco por Tab num campo de outra folha: mostra a folha dele em vez de deixar o navegador empurrar o texto
  const onFocus = (e: React.FocusEvent) => {
    const f = fluxo.current;
    if (rolar || !f || !passo) return;
    const x = (e.target as HTMLElement).getBoundingClientRect().left - f.getBoundingClientRect().left;
    const alvo = Math.max(0, Math.min(n - 1, Math.floor(x / passo)));
    if (alvo !== k) setK(alvo);
  };

  // arrastar para o lado no celular vira a folha, se o toque não começou numa simulação ou controle
  const toque = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    toque.current = (e.target as HTMLElement).closest(INTERATIVO) ? null : { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const ini = toque.current;
    toque.current = null;
    if (!ini) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - ini.x;
    if (Math.abs(dx) > 70 && Math.abs(t.clientY - ini.y) < 50) virar(dx < 0 ? 1 : -1);
  };

  const p = paginas[i];
  const primeira = i === 0 && k === 0;
  const ultima = i === total - 1 && k === n - 1;
  return (
    <div className="mx-auto max-w-5xl overflow-x-clip" data-leitor data-formato={formato}>
      <div className="mb-2 flex min-h-7 items-center gap-2">
        <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground" aria-hidden>
          {p.corrido}
        </p>
        <MenuFormato formato={formato} onChange={setFormato} />
      </div>
      <div ref={area} className="flex items-center justify-center" style={altura ? { height: altura } : undefined}>
        <div className="relative" style={tam ? { width: tam.w, height: tam.h } : { width: "100%", minHeight: "70dvh" }}>
          <article
            ref={folha}
            key={p.id}
            data-pagina={p.id}
            data-folha={k + 1}
            data-folhas={n}
            data-rolagem={rolar || undefined}
            aria-label={`Página ${i + 1} de ${total}${n > 1 ? `, folha ${k + 1} de ${n}` : ""}`}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            onFocus={onFocus}
            className="relative h-full w-full origin-left rounded-md border bg-card shadow-sm [backface-visibility:hidden]"
          >
            <div
              ref={caixa}
              className={rolar ? "absolute overflow-y-auto overscroll-contain" : "absolute overflow-clip"}
              style={{ inset: pad }}
              data-caixa
            >
              <div
                ref={fluxo}
                data-fluxo
                className={
                  rolar
                    ? "space-y-4"
                    : "h-full [&_figure]:break-inside-avoid [&_h2]:break-after-avoid [&_h3]:break-after-avoid [&_li]:break-inside-avoid [&_p]:break-inside-avoid [&>*+*]:mt-4"
                }
                style={
                  rolar || !interno
                    ? undefined
                    : { columnCount: duas ? 2 : 1, columnGap: gap, columnFill: "auto", transform: `translateX(${-k * passo}px)` }
                }
              >
                {p.conteudo}
              </div>
            </div>
          </article>
          <div ref={camada} className="pointer-events-none absolute inset-0" aria-hidden data-camada-virada />
        </div>
      </div>

      <nav ref={nav} aria-label="Páginas do livro" className="sticky bottom-0 z-30 -mx-3 mt-3 flex items-center gap-1 border-t bg-background/95 px-3 py-2 backdrop-blur sm:mx-0 sm:rounded-md sm:border">
        <button type="button" onClick={() => virar(-1)} disabled={primeira} className="flex min-h-11 items-center gap-1 rounded-md px-2 text-sm hover:bg-accent disabled:opacity-40">
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">Anterior</span>
        </button>
        <a href="#sumario" className="flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm hover:bg-accent">
          <List className="size-4" />
          Sumário
        </a>
        <span className="mx-auto text-center text-sm tabular-nums text-muted-foreground">
          <span data-numero-pagina>{i === 0 ? "capa" : `p. ${i + 1} de ${total}`}</span>
          {n > 1 && (
            <span className="ml-1.5 text-xs" data-numero-folha>
              · folha {k + 1}/{n}
            </span>
          )}
        </span>
        <button
          type="button"
          aria-label="Rascunho"
          onClick={() => window.dispatchEvent(new Event("rascunho:abrir"))}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          data-acao="rascunho-livro"
        >
          <NotebookPen className="size-4" />
        </button>
        <button type="button" onClick={() => virar(1)} disabled={ultima} className="flex min-h-11 items-center gap-1 rounded-md px-2 text-sm hover:bg-accent disabled:opacity-40">
          <span className="hidden sm:inline">Próxima</span>
          <ChevronRight className="size-4" />
        </button>
      </nav>
    </div>
  );
}
