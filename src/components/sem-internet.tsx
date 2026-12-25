"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Download } from "lucide-react";
import { apagar, baixar, copiaGuardada, daParaUsar, ErroAoBaixar, MB_APARELHO, MB_REDE, pelaMetade, versaoPublicada, type Copia, type Falha } from "@/lib/sem-internet";
import { Button } from "@/components/ui/button";
import { Info } from "@/components/ui/info";

const FALHOU: Record<Falha, string> = {
  rede: "A internet falhou no meio. O que já veio está guardado: toque em Continuar.",
  mudou: "O site foi atualizado agora há pouco. Espere uns minutos e tente de novo.",
  espaco: `Faltou espaço no aparelho: a cópia ocupa uns ${MB_APARELHO} MB.`,
};

/** Baixar o caderno inteiro para abrir sem internet. Só aparece onde funciona: no site publicado e em navegador com service worker. */
export function SemInternet() {
  const [pronto, setPronto] = useState(false); // já olhou o que está no aparelho
  const [copia, setCopia] = useState<Copia | null>(null);
  const [metade, setMetade] = useState(false);
  const [nova, setNova] = useState(false);
  const [andamento, setAndamento] = useState<number | null>(null); // 0 a 1; null = parado
  const [falha, setFalha] = useState<Falha | null>(null);
  const parar = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!daParaUsar()) return;
    let vivo = true;
    (async () => {
      const c = await copiaGuardada();
      const m = await pelaMetade();
      if (!vivo) return;
      setCopia(c);
      setMetade(m);
      setPronto(true);
      if (c) {
        const v = await versaoPublicada();
        if (vivo) setNova(v !== null && v !== c.versao);
      }
    })().catch(() => {}); // aba anônima de alguns navegadores não deixa guardar nada: o botão não aparece
    return () => {
      vivo = false;
      parar.current?.abort();
    };
  }, []);

  if (!pronto) return null;

  async function comecar() {
    const c = new AbortController();
    parar.current = c;
    setFalha(null);
    setAndamento(0);
    try {
      setCopia(await baixar((b, t) => setAndamento(b / t), c.signal));
      setMetade(false);
      setNova(false);
    } catch (e) {
      if (e instanceof ErroAoBaixar) setFalha(e.falha);
      setMetade(await pelaMetade().catch(() => false));
    }
    setAndamento(null);
  }

  async function tirar() {
    await apagar();
    setCopia(null);
    setMetade(false);
    setNova(false);
    setFalha(null);
  }

  const baixando = andamento !== null;
  const pct = Math.floor((andamento ?? 0) * 100);
  return (
    <section aria-label="Estudar sem internet" data-sem-internet className="space-y-2 rounded-lg border px-3 py-2 text-sm">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {copia ? <Check className="size-4 shrink-0 text-ok" aria-hidden /> : <Download className="size-4 shrink-0" aria-hidden />}
        <span className="font-medium">{copia ? "Pronto para usar sem internet" : "Estudar sem internet"}</span>
        <Info titulo="Estudar sem internet">
          <p>
            Baixa o caderno inteiro para este aparelho: leitura, simulações, quizzes, exercícios, Lua Lab e grade. São uns {MB_REDE} MB de internet e {MB_APARELHO} MB de espaço.
          </p>
          <p>Depois, é só abrir o endereço de sempre, com ou sem internet. Com internet, você continua vendo a versão mais nova.</p>
          <p>Ficam de fora os vídeos e a Party, que precisam de rede.</p>
        </Info>
        <div className="ml-auto flex gap-1">
          {baixando ? (
            <Button size="sm" variant="ghost" onClick={() => parar.current?.abort()}>
              Parar
            </Button>
          ) : (
            <>
              {copia && (
                <Button size="sm" variant="ghost" onClick={tirar}>
                  Apagar
                </Button>
              )}
              {(!copia || nova) && (
                <Button size="sm" variant="secondary" onClick={comecar}>
                  {copia ? "Atualizar" : metade ? "Continuar" : `Baixar (${MB_REDE} MB)`}
                </Button>
              )}
            </>
          )}
        </div>
      </div>
      {baixando && (
        <div className="space-y-1">
          <div role="progressbar" aria-label="Baixando o caderno" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-foreground/70" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-muted-foreground">Baixando: {pct} %. Deixe esta página aberta.</p>
        </div>
      )}
      {!baixando && copia && (
        <p className="text-xs text-muted-foreground">
          Baixado em {new Date(copia.em).toLocaleDateString("pt-BR")}.{nova && " Já existe uma versão mais nova."}
        </p>
      )}
      {!baixando && falha && (
        <p role="alert" className="text-xs">
          {FALHOU[falha]}
        </p>
      )}
    </section>
  );
}
