"use client";
import { useEffect, useRef, useState } from "react";
import type { Pergunta, WorkedExample } from "@/content/types";
import { Linha, Md } from "@/lib/md";
import { rodadas } from "@/lib/rodadas";
import { Button } from "@/components/ui/button";

function Passo({ n, texto }: { n: number; texto: string }) {
  return (
    <li className="flex gap-2 text-sm animate-in fade-in slide-in-from-top-1">
      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">{n}</span>
      <Md text={texto} className="min-w-0 flex-1 [&>p]:my-0" />
    </li>
  );
}

/** Explicar o porquê com as próprias palavras fixa mais que reler o exemplo. Nada do que a pessoa escreve é salvo. */
function Explique({ p, escondida }: { p: Pergunta; escondida: boolean }) {
  const [texto, setTexto] = useState("");
  const [aberta, setAberta] = useState(false);
  return (
    <div data-explique hidden={escondida} className="space-y-2 rounded-md border border-dashed p-3 text-sm">
      <p className="text-xs font-semibold uppercase text-muted-foreground">Explique com suas palavras</p>
      <p className="font-medium"><Linha text={p.pergunta} /></p>
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        aria-label="Sua explicação"
        placeholder="Como você contaria isso a um colega?"
        rows={2}
        className="w-full rounded-md border bg-background p-2"
      />
      {aberta ? (
        <div className="rounded-md bg-muted/50 p-2"><Linha text={p.resposta} /></div>
      ) : (
        <Button size="sm" variant="secondary" onClick={() => setAberta(true)}>
          {texto.trim() ? "Comparar" : "Ver a explicação"}
        </Button>
      )}
    </div>
  );
}

/**
 * Exemplo resolvido em três tempos: ver os passos um a um, explicar o porquê, e refazer com passos apagados,
 * até sobrar só o enunciado.
 */
export function WorkedExampleView({ ex, n }: { ex: WorkedExample; n: number }) {
  const total = ex.steps.length;
  const [shown, setShown] = useState(0);
  const [rodada, setRodada] = useState(-1); // -1 = vendo o exemplo; 0, 1, 2 = refazendo
  const [abertos, setAbertos] = useState(0); // passos apagados que a pessoa já conferiu nesta rodada
  const rs = rodadas(total);
  const apagados = rodada < 0 ? 0 : rs[rodada];
  const visiveis = rodada < 0 ? shown : total - apagados + abertos;
  const done = visiveis >= total;
  const card = useRef<HTMLDivElement>(null);
  const rodadaVista = useRef(rodada);
  // apagar passos encolhe o cartão e o tiraria da tela: a cada rodada, a tela volta para o enunciado
  useEffect(() => {
    if (rodadaVista.current === rodada) return;
    rodadaVista.current = rodada;
    card.current?.scrollIntoView({ block: "start" });
    card.current?.focus({ preventScroll: true });
  }, [rodada]);
  const refazer = (r: number) => {
    setRodada(r);
    setAbertos(0);
    setShown(total);
  };
  const rotulo = (k: number) => (k === total ? "só com o enunciado" : k === 1 ? "com o último passo apagado" : `com os ${k} últimos passos apagados`);
  return (
    <div ref={card} tabIndex={-1} data-exemplo className="scroll-mt-40 space-y-2 rounded-xl border p-3 outline-none">
      <div className="text-xs font-semibold uppercase text-muted-foreground">
        Exemplo {n}
        {rodada >= 0 && <span className="normal-case">, {rotulo(apagados)}</span>}
      </div>
      <Md text={ex.statement} className="text-sm" />
      <ol className="space-y-2">
        {ex.steps.slice(0, visiveis).map((s, i) => (
          <Passo key={i} n={i + 1} texto={s} />
        ))}
      </ol>
      {!done && rodada < 0 && (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => setShown(shown + 1)}>
            Próximo passo ({shown + 1}/{total})
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setShown(total)}>
            Mostrar tudo
          </Button>
        </div>
      )}
      {!done && rodada >= 0 && (
        <div className="space-y-2 rounded-md border border-dashed p-2 text-sm">
          <p>
            Faça o passo {visiveis + 1} de {total} no caderno e depois confira.
          </p>
          <Button size="sm" variant="secondary" onClick={() => setAbertos(abertos + 1)}>
            Conferir o passo {visiveis + 1}
          </Button>
        </div>
      )}
      {done && (
        <div className="rounded-md bg-ok/10 p-2 text-sm">
          <Md text={ex.answer} />
        </div>
      )}
      {/* continua montada durante o "Refazer", para não perder o que a pessoa escreveu */}
      {shown >= total && <Explique p={ex.porque} escondida={rodada >= 0} />}
      {done && (
        <div className="flex flex-wrap gap-2">
          {rodada + 1 < rs.length && (
            <Button size="sm" variant="secondary" onClick={() => refazer(rodada + 1)} className="h-auto whitespace-normal py-1.5 text-left">
              Refazer {rotulo(rs[rodada + 1])}
            </Button>
          )}
          {rodada >= 0 && (
            <Button size="sm" variant="ghost" onClick={() => setRodada(-1)}>
              Voltar ao exemplo
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
