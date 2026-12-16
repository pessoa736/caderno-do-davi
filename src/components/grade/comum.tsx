"use client";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { codigosDe, exprTexto, type Grade, type Item } from "@/lib/grade";
import { marcar, type Marca } from "@/lib/grade-store";
import { TurmasDe } from "./turmas";

export const nomeCurto = (g: Grade, code: string) => {
  const it = g.itens.get(code);
  return it ? `${it.name} (${code})` : `${code} (fora desta grade)`;
};

/**
 * Botões "Paguei", "Pagando" (estou cursando agora) e "Quero pagar". Obrigatória não tem "Quero": ela entra no
 * plano de qualquer jeito. Tocar de novo na marca ativa tira a marca.
 */
export function MarcaBotoes({ item, marca, compacto }: { item: Item; marca?: Marca; compacto?: boolean }) {
  const btn = (m: Marca, rotulo: string, cor: string, titulo: string) => (
    <button
      type="button"
      aria-pressed={marca === m}
      data-marca={m}
      title={titulo}
      onClick={() => marcar(item.code, m)}
      className={cn(
        "min-h-9 rounded-md border px-2 text-xs font-medium transition-colors sm:px-2.5",
        marca === m ? cor : "border-border text-muted-foreground hover:bg-accent",
      )}
    >
      {rotulo}
    </button>
  );
  return (
    <div className={cn("flex shrink-0 gap-1", compacto && "gap-1")}>
      {btn("feita", marca === "feita" ? "✓ Paguei" : "Paguei", "border-[var(--green)] bg-[var(--green)] text-background", "Já paguei (fui aprovado)")}
      {btn("cursando", marca === "cursando" ? "✓ Pagando" : "Pagando", "border-[var(--cursando)] bg-[var(--cursando)] text-background", "Estou pagando (cursando agora)")}
      {!item.obrigatoria && btn("quero", marca === "quero" ? "✓ Quero" : "Quero", "border-[var(--hl)] bg-[var(--hl)] text-background", "Quero pagar")}
    </div>
  );
}

/** Pré, correquisitos, o que libera, equivalências, turmas do semestre e a ementa (as duas últimas carregadas só quando abre). */
export function Detalhe({ g, code, marcas }: { g: Grade; code: string; marcas: Record<string, Marca> }) {
  const it = g.itens.get(code)!;
  const [ementa, setEmenta] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let vivo = true;
    import("@/content/grade/ementas").then((m) => vivo && setEmenta(m.ementas[code] ?? null));
    return () => {
      vivo = false;
    };
  }, [code]);
  const libera = g.libera.get(code) ?? [];
  const coDe = g.coDe.get(code) ?? [];
  const fora = [...codigosDe(it.pre), ...codigosDe(it.co)].filter((c) => !g.itens.has(c));
  const feito = (c: string) => marcas[c] === "feita";
  const nome = (c: string) =>
    g.itens.has(c) ? `${g.itens.get(c)!.name} (${c})${feito(c) ? " ✓" : marcas[c] === "cursando" ? " (pagando)" : ""}` : `${c}*`;
  return (
    <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]" data-detalhe={code}>
      <dt className="font-medium">Pré-requisitos</dt>
      <dd>{exprTexto(it.pre, nome)}</dd>
      <dt className="font-medium">Correquisitos</dt>
      <dd>{exprTexto(it.co, nome)}</dd>
      <dt className="font-medium">Libera</dt>
      <dd>{libera.length ? libera.map((c) => nome(c)).join(" · ") : "nada nesta grade"}</dd>
      {coDe.length > 0 && (
        <>
          <dt className="font-medium">É correquisito de</dt>
          <dd>{coDe.map((c) => nome(c)).join(" · ")}</dd>
        </>
      )}
      <dt className="font-medium">Equivalências</dt>
      <dd className="break-words">{it.equiv ?? "nenhuma"}</dd>
      <dt className="font-medium">Turmas</dt>
      <dd>
        <TurmasDe code={code} />
      </dd>
      <dt className="font-medium">Ementa</dt>
      <dd className="text-muted-foreground">{ementa === undefined ? "carregando…" : (ementa ?? "o SIGAA não traz a ementa")}</dd>
      {it.obs && <p className="text-xs text-[var(--red)] sm:col-span-2">Atenção: {it.obs}</p>}
      {fora.length > 0 && (
        <p className="text-xs text-muted-foreground sm:col-span-2">
          * Código que não está nesta estrutura curricular, em geral o de um currículo antigo ou de outro curso. Ele vale se estiver no seu histórico.
        </p>
      )}
    </dl>
  );
}
