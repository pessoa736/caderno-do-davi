"use client";
import { useEffect, useRef, useState } from "react";
import { Headphones, Pause, Play, SkipBack, SkipForward, Square } from "lucide-react";

/**
 * Ouvir o texto da aba Ler com a voz do próprio aparelho (Web Speech API, sem servidor).
 * Lê os blocos marcados com [data-ouvir] (o Conteúdo e os Erros comuns), um parágrafo por vez,
 * destaca o trecho e rola até ele, para o texto continuar na tela e o tempo de leitura continuar contando.
 * Fórmulas do KaTeX são lidas a partir do TeX, com as notações mais comuns trocadas por palavras.
 */

const SELETOR = "[data-ouvir] :is(h3, p, li, td, th, [data-nota], .katex-display)";
const VELOCIDADES = [0.8, 1, 1.25, 1.5, 1.75, 2];

/** TeX → algo que a voz em português consegue ler. Não precisa ser perfeito, só compreensível. */
function texParaFala(t: string): string {
  let s = t.replace(/\\[,;:! ]/g, " ").replace(/\\left|\\right/g, "");
  for (let i = 0; i < 4; i++) {
    s = s
      .replace(/_\{([^{}]*)\}/g, " $1 ")
      .replace(/\^\{2\}/g, " ao quadrado ")
      .replace(/\^\{3\}/g, " ao cubo ")
      .replace(/\^\{([^{}]*)\}/g, " elevado a ($1) ")
      .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, " ($1) sobre ($2) ")
      .replace(/\\sqrt\{([^{}]*)\}/g, " raiz de ($1) ")
      .replace(/\\(?:text|mathrm|mathbf|operatorname|bar|overline)\{([^{}]*)\}/g, "$1");
  }
  return s
    .replace(/\^\{?2\}?/g, " ao quadrado ")
    .replace(/\^\{?3\}?/g, " ao cubo ")
    .replace(/\^\{([^{}]*)\}|\^(\S)/g, " elevado a $1$2 ")
    .replace(/_\{([^{}]*)\}|_(\S)/g, " $1$2 ")
    .replace(/\\cdot|\\times/g, " vezes ")
    .replace(/\\int/g, " integral de ")
    .replace(/\\sum|\\Sigma/g, " somatório de ")
    .replace(/\\pm/g, " mais ou menos ")
    .replace(/\\approx/g, " aproximadamente ")
    .replace(/\\leq?/g, " menor ou igual a ")
    .replace(/\\geq?/g, " maior ou igual a ")
    .replace(/\\neq/g, " diferente de ")
    .replace(/\\(?:to|rightarrow|Rightarrow)/g, " então ")
    .replace(/\\theta/g, " teta ")
    .replace(/\\pi/g, " pi ")
    .replace(/\\(sin|sen)/g, " seno ")
    .replace(/\\cos/g, " cosseno ")
    .replace(/\\tan/g, " tangente ")
    .replace(/\\Delta/g, " delta ")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[{}]/g, " ")
    .replace(/=/g, " igual a ")
    .replace(/(^|\s|\()-/g, "$1 menos ")
    .replace(/ - /g, " menos ")
    .replace(/\//g, " sobre ");
}

/** Texto de um bloco, com as fórmulas trocadas pela versão falada e os símbolos soltos por palavras. */
function textoDe(el: Element): string {
  const c = el.cloneNode(true) as Element;
  c.querySelectorAll(".katex").forEach((k) => {
    const tex = k.querySelector("annotation")?.textContent ?? "";
    k.replaceWith(document.createTextNode(` ${texParaFala(tex)} `));
  });
  c.querySelectorAll("sub").forEach((e) => e.replaceWith(document.createTextNode(` ${e.textContent} `)));
  c.querySelectorAll("sup").forEach((e) => e.replaceWith(document.createTextNode(` elevado a ${e.textContent} `)));
  return (c.textContent ?? "")
    .replace(/²/g, " ao quadrado ")
    .replace(/³/g, " ao cubo ")
    .replace(/⁴/g, " à quarta ")
    .replace(/·|×/g, " vezes ")
    .replace(/≈/g, " aproximadamente ")
    .replace(/→/g, ", então ")
    .replace(/Σ/g, " somatório de ")
    .replace(/±/g, " mais ou menos ")
    .replace(/√/g, " raiz de ")
    .replace(/θ/g, " teta ")
    .replace(/π/g, " pi ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Corta parágrafos longos em frases: o Chrome costuma parar sozinho em falas muito longas. */
function pedacos(t: string): string[] {
  if (t.length < 220) return [t];
  return t.match(/[^.!?;:]+[.!?;:]*\s*/g)?.map((x) => x.trim()).filter(Boolean) ?? [t];
}

interface Trecho {
  el: Element;
  texto: string;
}

export function Ouvir() {
  const [suporte, setSuporte] = useState(false);
  const [tocando, setTocando] = useState(false);
  const [pos, setPos] = useState(-1); // índice do bloco atual; -1 = parado
  const [total, setTotal] = useState(0);
  const [vel, setVel] = useState(1);
  const [aviso, setAviso] = useState<string | null>(null);
  const vivas = useRef<SpeechSynthesisUtterance[]>([]); // o Chrome descarta falas sem referência e o onend nunca chega
  const trechos = useRef<Trecho[]>([]);
  const voz = useRef<SpeechSynthesisVoice | null>(null);
  const [vozes, setVozes] = useState<SpeechSynthesisVoice[]>([]);
  const [vozNome, setVozNome] = useState(""); // "" = voz padrão do sistema
  const ruins = useRef(new Set<string>()); // vozes que já deram synthesis-failed nesta página
  const geracao = useRef(0); // invalida falas antigas quando o usuário pula ou para
  const velR = useRef(vel);
  velR.current = vel;

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    setSuporte(true);
    const escolhe = () => {
      const vs = speechSynthesis.getVoices();
      // português primeiro, o resto depois, cada grupo em ordem alfabética
      const pt = (v: SpeechSynthesisVoice) => (v.lang.toLowerCase().startsWith("pt") ? 0 : 1);
      const ord = [...vs].sort((a, b) => pt(a) - pt(b) || a.name.localeCompare(b.name));
      setVozes(ord);
      let salva = "";
      try {
        salva = localStorage.getItem("ouvir:voz") ?? "";
      } catch {}
      voz.current =
        ord.find((v) => v.name === salva) ?? ord.find((v) => v.lang === "pt-BR") ?? ord.find((v) => pt(v) === 0) ?? null;
      setVozNome(voz.current?.name ?? "");
    };
    escolhe();
    speechSynthesis.addEventListener("voiceschanged", escolhe);
    try {
      const v = Number(localStorage.getItem("ouvir:vel"));
      if (VELOCIDADES.includes(v)) setVel(v);
    } catch {}
    return () => {
      speechSynthesis.removeEventListener("voiceschanged", escolhe);
      speechSynthesis.cancel();
      marcar(null);
    };
  }, []);

  function marcar(el: Element | null) {
    document.querySelectorAll("[data-ouvindo]").forEach((e) => e.removeAttribute("data-ouvindo"));
    el?.setAttribute("data-ouvindo", "");
  }

  function coletar() {
    const els = Array.from(document.querySelectorAll(SELETOR)).filter(
      // não lê duas vezes: pula o bloco que está dentro de outro que já é lido
      (e) => !e.parentElement?.closest(SELETOR),
    );
    trechos.current = els.map((el) => ({ el, texto: textoDe(el) })).filter((t) => t.texto.length > 1);
    setTotal(trechos.current.length);
  }

  function falar(i: number) {
    const g = ++geracao.current;
    if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
    const t = trechos.current[i];
    if (!t) {
      parar();
      return;
    }
    setPos(i);
    setTocando(true);
    marcar(t.el);
    t.el.scrollIntoView({ behavior: "smooth", block: "center" });
    const partes = pedacos(t.texto);
    const vs = speechSynthesis.getVoices();
    if (!vs.length) {
      setAviso("O navegador não tem nenhuma voz instalada. No Linux, instale speech-dispatcher e espeak-ng e reabra o navegador; ou use o site no celular.");
    } else if (!voz.current) {
      setAviso("Nenhuma voz em português: vai sair com a voz padrão do aparelho.");
    } else setAviso(null);
    vivas.current = [];
    // falar logo depois de cancel() às vezes é engolido pelo Chrome: espera um instante
    setTimeout(() => {
      if (g !== geracao.current) return;
      speechSynthesis.resume(); // o Chrome pode ficar "pausado" sozinho e calar tudo
    partes.forEach((p, k) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = "pt-BR";
      if (voz.current) u.voice = voz.current;
      u.rate = velR.current;
      u.onstart = () => setAviso((x) => (x?.includes("tentando") || x?.includes("não falou") ? null : x));
      u.onerror = (e) => {
        if (g !== geracao.current || e.error === "interrupted" || e.error === "canceled") return;
        // a voz escolhida não funciona (no Linux o speech-dispatcher lista vozes de módulos que não estão
        // instalados): marca como ruim e tenta a próxima em português, depois a voz padrão do sistema
        const atual = voz.current?.name ?? "";
        ruins.current.add(atual);
        const prox = [...vozes.filter((v) => v.lang.toLowerCase().startsWith("pt")).map((v) => v.name), ""].find(
          (n) => !ruins.current.has(n),
        );
        if (e.error === "synthesis-failed" && prox !== undefined) {
          trocaVoz(prox, false);
          setAviso(`A voz "${atual || "padrão"}" falhou; tentando ${prox ? `"${prox}"` : "a voz padrão do sistema"}…`);
          falar(i);
          return;
        }
        setAviso(`A voz falhou (${e.error}). Escolha outra voz na lista, ou use o site no celular.`);
        setTocando(false);
      };
      vivas.current.push(u);
      if (k === partes.length - 1)
        u.onend = () => {
          if (g === geracao.current) falar(i + 1);
        };
      speechSynthesis.speak(u);
    });
      // se em 3 s nada começou a sair, avisa em vez de ficar mudo calado
      setTimeout(() => {
        if (g === geracao.current && !speechSynthesis.speaking && !speechSynthesis.pending)
          setAviso((a) => a ?? "O navegador aceitou o pedido mas não falou nada. No Linux, isso costuma ser falta do speech-dispatcher/espeak-ng.");
      }, 3000);
    }, 80);
  }

  function play() {
    if (!trechos.current.length || pos < 0) coletar();
    // pausar no Android é instável: em vez de pause/resume, recomeça o parágrafo onde parou
    falar(Math.max(0, pos));
  }

  function pausar() {
    geracao.current++;
    speechSynthesis.cancel();
    setTocando(false);
  }

  function parar() {
    pausar();
    setPos(-1);
    marcar(null);
  }

  function trocaVoz(nome: string, recomeca = true) {
    voz.current = vozes.find((v) => v.name === nome) ?? null;
    setVozNome(nome);
    try {
      localStorage.setItem("ouvir:voz", nome);
    } catch {}
    if (recomeca && tocando) falar(pos);
  }

  function mudaVel(v: number) {
    setVel(v);
    velR.current = v;
    try {
      localStorage.setItem("ouvir:vel", String(v));
    } catch {}
    if (tocando) falar(pos); // a velocidade só vale para falas novas
  }

  if (!suporte) return null;

  const btn = "inline-flex size-9 items-center justify-center rounded-md hover:bg-accent disabled:opacity-40";
  return (
    <div data-ouvir-player className="sticky top-24 z-20 flex flex-wrap items-center gap-1 rounded-lg border bg-background/95 px-2 py-1.5 text-sm shadow-sm backdrop-blur">
      <Headphones className="mx-1 size-4 text-muted-foreground" aria-hidden />
      <span className="mr-1 font-medium">Ouvir</span>
      <button type="button" className={btn} onClick={() => falar(pos - 1)} disabled={pos <= 0} title="Parágrafo anterior" aria-label="Parágrafo anterior">
        <SkipBack className="size-4" />
      </button>
      {tocando ? (
        <button type="button" className={btn} onClick={pausar} title="Pausar" aria-label="Pausar">
          <Pause className="size-5" />
        </button>
      ) : (
        <button type="button" className={btn} onClick={play} title={pos < 0 ? "Ouvir o conteúdo" : "Continuar"} aria-label="Ouvir">
          <Play className="size-5" />
        </button>
      )}
      <button type="button" className={btn} onClick={() => falar(pos + 1)} disabled={pos < 0 || pos >= total - 1} title="Próximo parágrafo" aria-label="Próximo parágrafo">
        <SkipForward className="size-4" />
      </button>
      <button type="button" className={btn} onClick={parar} disabled={pos < 0} title="Parar" aria-label="Parar">
        <Square className="size-4" />
      </button>
      <select
        value={vel}
        onChange={(e) => mudaVel(Number(e.target.value))}
        aria-label="Velocidade"
        className="ml-1 h-8 rounded-md border bg-background px-1 text-xs"
      >
        {VELOCIDADES.map((v) => (
          <option key={v} value={v}>
            {String(v).replace(".", ",")}×
          </option>
        ))}
      </select>
      {vozes.length > 0 && (
        <select
          value={vozNome}
          onChange={(e) => {
            ruins.current.delete(e.target.value);
            trocaVoz(e.target.value);
          }}
          aria-label="Voz"
          title="Voz"
          className="h-8 max-w-40 rounded-md border bg-background px-1 text-xs"
        >
          <option value="">Voz padrão do sistema</option>
          {vozes.map((v) => (
            <option key={v.voiceURI + v.name} value={v.name}>
              {v.name} ({v.lang})
            </option>
          ))}
        </select>
      )}
      {aviso && <p className="w-full px-1 pt-1 text-xs text-bad">{aviso}</p>}
      {pos >= 0 && (
        <span className="ml-auto text-xs tabular-nums text-muted-foreground">
          {pos + 1}/{total}
        </span>
      )}
    </div>
  );
}
