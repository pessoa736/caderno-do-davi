"use client";
import { useEffect, useRef, useState } from "react";
import { replaceAll, useProgress } from "@/lib/progress";
import { juntar, juntarGrade, lerArquivo, montarArquivo, resumo, TETO, type ArquivoProgresso, type LuaSalvo } from "@/lib/progress-file";
import { gradeVazia, trocarGrade, useGrade } from "@/lib/grade-store";
import { Button } from "@/components/ui/button";

// Código salvo do Lua Lab: uma chave `lua:<id>` por problema (ver lua-lab.tsx).
function lerLua(): LuaSalvo {
  const out: LuaSalvo = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      if (!k.startsWith("lua:")) continue;
      try {
        out[k.slice(4)] = JSON.parse(localStorage.getItem(k) ?? "null") ?? {};
      } catch {}
    }
  } catch {} // navegador com o armazenamento bloqueado: não há nada salvo
  return out;
}

/** Devolve quantos códigos não couberam no armazenamento do navegador (ou todos, se ele está bloqueado). */
function gravarLua(lua: LuaSalvo, substituir: boolean): number {
  let fora = 0;
  if (substituir)
    for (const k of Object.keys(lerLua()))
      try {
        localStorage.removeItem(`lua:${k}`);
      } catch {}
  for (const [id, v] of Object.entries(lua))
    try {
      // ao juntar, o código que já está neste navegador ganha: é o mais recente aqui
      if (!substituir && localStorage.getItem(`lua:${id}`)) continue;
      localStorage.setItem(`lua:${id}`, JSON.stringify(v));
    } catch {
      fora++;
    }
  return fora;
}

function Resumo({ r }: { r: ReturnType<typeof resumo> }) {
  const itens = [
    [r.questoes, "questões e exercícios na fila de revisão"],
    [r.quizzes, "quizzes com nota"],
    [r.topicos, "tópicos abertos"],
    [r.problemas, "problemas Lua resolvidos"],
    [r.codigos, "códigos Lua em andamento"],
    [r.materias, "matérias marcadas na grade"],
  ] as const;
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3">
      {itens.map(([n, rotulo]) => (
        <li key={rotulo}>
          <strong className="tabular-nums">{n}</strong> <span className="text-muted-foreground">{rotulo}</span>
        </li>
      ))}
    </ul>
  );
}

const dataBR = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "data desconhecida" : d.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
};

export function ProgressTransfer() {
  const st = useProgress();
  const grade = useGrade();
  const [texto, setTexto] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [colado, setColado] = useState("");
  const [lido, setLido] = useState<{ arquivo: ArquivoProgresso; descartados: number } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [feito, setFeito] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // o resumo do navegador depende do localStorage: só existe no cliente
  const [lua, setLua] = useState<LuaSalvo>({});
  const atualLua = () => {
    const l = lerLua();
    setLua(l);
    return l;
  };
  useEffect(() => {
    atualLua();
  }, []);
  const r = resumo(st, lua, grade);
  const vazio = Object.values(r).every((n) => n === 0);

  // armazenamento persistente: pede ao navegador para não apagar os dados do site quando faltar espaço
  type Persist = "sem-suporte" | "sim" | "nao" | "negado";
  const [persist, setPersist] = useState<Persist | null>(null);
  useEffect(() => {
    if (!navigator.storage?.persisted) setPersist("sem-suporte");
    else navigator.storage.persisted().then((p) => setPersist(p ? "sim" : "nao"));
  }, []);
  async function pedirPersistencia() {
    const ok = await navigator.storage.persist();
    setPersist(ok ? "sim" : "negado");
  }

  const gerar = () => JSON.stringify(montarArquivo(st, atualLua(), grade));

  function baixar() {
    const blob = new Blob([gerar()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `caderno-do-davi-progresso-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function copiar() {
    const t = gerar();
    setTexto(t);
    try {
      await navigator.clipboard.writeText(t);
      setCopiado(true);
    } catch {
      setCopiado(false); // sem permissão: o texto fica na caixa abaixo para copiar à mão
    }
  }

  function ler(t: string) {
    setFeito(null);
    const l = lerArquivo(t);
    if (l.ok) {
      setLido({ arquivo: l.arquivo, descartados: l.descartados });
      setErro(null);
    } else {
      setLido(null);
      setErro(l.erro);
    }
  }

  async function lerDoArquivo(f: File | undefined) {
    if (!f) return;
    // antes de abrir: um vídeo escolhido por engano não vai inteiro para a memória
    if (f.size > 2 * TETO.texto) ler(" ".repeat(TETO.texto + 1));
    else ler(await f.text());
  }

  function aplicar(modo: "juntar" | "substituir") {
    if (!lido) return;
    if (modo === "substituir" && !confirm("Apagar o progresso deste navegador e ficar só com o do arquivo?")) return;
    replaceAll(modo === "juntar" ? juntar(st, lido.arquivo.progresso) : lido.arquivo.progresso);
    const fora = gravarLua(lido.arquivo.lua, modo === "substituir");
    if (modo === "substituir") trocarGrade(lido.arquivo.grade ?? gradeVazia);
    else trocarGrade(juntarGrade(grade, lido.arquivo.grade) ?? gradeVazia);
    atualLua();
    setFeito(
      (modo === "juntar" ? "Pronto: o progresso do arquivo foi juntado ao deste navegador." : "Pronto: este navegador agora tem só o progresso do arquivo.") +
        (fora ? ` ${fora === 1 ? "Um código" : `${fora} códigos`} do Lua Lab não ${fora === 1 ? "coube" : "couberam"} no armazenamento do navegador.` : ""),
    );
    setLido(null);
    setColado("");
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="space-y-8">
      <section aria-labelledby="neste-navegador" className="space-y-2 rounded-xl border p-4">
        <h2 id="neste-navegador" className="font-semibold">
          Neste navegador agora
        </h2>
        <Resumo r={r} />
        {vazio && <p className="text-sm text-muted-foreground">Ainda não há nada salvo aqui. Faça um quiz para começar, ou carregue um arquivo abaixo.</p>}
      </section>

      <section aria-labelledby="guardar" className="space-y-3">
        <h2 id="guardar" className="text-lg font-semibold">
          Guardar neste navegador
        </h2>
        <p className="text-sm text-muted-foreground">
          O progresso já fica salvo sozinho no armazenamento do navegador. Mas o navegador pode apagar dados de sites quando falta espaço, e
          o Safari, no iPhone, apaga os de sites que você não abre há uns 7 dias de uso. Dá para pedir que ele guarde de vez.
        </p>
        {persist === "sim" ? (
          <p role="status" className="rounded-md border border-ok bg-ok/10 p-3 text-sm">
            Este navegador vai manter o seu progresso, mesmo com pouco espaço. Limpar os dados do site à mão ainda apaga tudo.
          </p>
        ) : persist === "sem-suporte" ? (
          <p className="text-sm">Este navegador não aceita o pedido. Salve um arquivo de vez em quando, logo abaixo.</p>
        ) : (
          <div className="space-y-2">
            <Button variant="secondary" onClick={pedirPersistencia} disabled={persist === null}>
              Pedir para não apagar o progresso
            </Button>
            {persist === "negado" && (
              <p role="status" className="text-sm">
                O navegador recusou. O Chrome costuma aceitar depois que você usa o site por alguns dias, ou se o site for instalado na tela
                inicial. Enquanto isso, salve um arquivo de vez em quando.
              </p>
            )}
          </div>
        )}
      </section>

      <section aria-labelledby="salvar" className="space-y-3">
        <h2 id="salvar" className="text-lg font-semibold">
          Salvar
        </h2>
        <p className="text-sm text-muted-foreground">
          Gera um arquivo pequeno com o progresso deste navegador. Guarde onde quiser: no Drive, mandando para você mesmo no WhatsApp ou por e-mail.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={baixar}>Baixar arquivo de progresso</Button>
          <Button variant="secondary" onClick={copiar}>
            Copiar como texto
          </Button>
        </div>
        {texto !== null && (
          <div className="space-y-1">
            <p className="text-sm" role="status">
              {copiado ? "Copiado. Cole numa conversa ou nota para guardar." : "Não deu para copiar sozinho: selecione o texto abaixo e copie."}
            </p>
            <textarea
              readOnly
              value={texto}
              aria-label="Progresso como texto"
              onFocus={(e) => e.currentTarget.select()}
              className="h-24 w-full rounded-md border bg-muted/40 p-2 font-mono text-xs"
            />
          </div>
        )}
      </section>

      <section aria-labelledby="carregar" className="space-y-3">
        <h2 id="carregar" className="text-lg font-semibold">
          Carregar
        </h2>
        <p className="text-sm text-muted-foreground">Escolha o arquivo salvo, ou cole o texto copiado. Nada muda até você confirmar.</p>
        <div className="space-y-2">
          <label className="block text-sm font-medium" htmlFor="arquivo-progresso">
            Arquivo
          </label>
          <input
            ref={fileRef}
            id="arquivo-progresso"
            type="file"
            accept="application/json,.json,text/plain"
            onChange={(e) => lerDoArquivo(e.target.files?.[0])}
            className="block w-full text-sm file:mr-3 file:rounded-md file:border file:bg-secondary file:px-3 file:py-1.5 file:text-sm"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium" htmlFor="texto-progresso">
            Ou cole o texto
          </label>
          <textarea
            id="texto-progresso"
            value={colado}
            onChange={(e) => setColado(e.target.value)}
            placeholder='{"app":"estudos-ect", ...'
            className="h-20 w-full rounded-md border p-2 font-mono text-xs"
          />
          <Button variant="secondary" disabled={!colado.trim()} onClick={() => ler(colado)}>
            Ler o texto
          </Button>
        </div>

        {erro && (
          <p role="alert" className="rounded-md border border-bad bg-bad/10 p-3 text-sm">
            {erro}
          </p>
        )}

        {lido && (
          <div className="space-y-3 rounded-xl border p-4">
            <p className="text-sm">
              Arquivo salvo em <strong>{dataBR(lido.arquivo.salvoEm)}</strong>, com:
            </p>
            <Resumo r={resumo(lido.arquivo.progresso, lido.arquivo.lua, lido.arquivo.grade)} />
            {lido.descartados > 0 && (
              <p className="text-xs text-muted-foreground">{lido.descartados} registros com formato estranho foram ignorados.</p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => aplicar("juntar")}>Juntar com o deste navegador</Button>
              <Button variant="secondary" onClick={() => aplicar("substituir")}>
                Substituir o deste navegador
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Juntar não perde nada: de cada questão fica o registro de onde ela foi respondida mais vezes, de cada quiz a melhor nota, e os
              códigos Lua deste navegador são mantidos. Substituir apaga o daqui e fica só com o do arquivo.
            </p>
          </div>
        )}

        {feito && (
          <p role="status" className="rounded-md border border-ok bg-ok/10 p-3 text-sm">
            {feito}
          </p>
        )}
      </section>
    </div>
  );
}
