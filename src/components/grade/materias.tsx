"use client";
import { useMemo, useState } from "react";
import type { Grade, Item } from "@/lib/grade";
import type { Marca } from "@/lib/grade-store";
import { Info } from "@/components/ui/info";
import { Detalhe, MarcaBotoes } from "./comum";
import { ProfessoresPreferidos } from "./professores";

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function Linha({ g, item, marca, marcas }: { g: Grade; item: Item; marca?: Marca; marcas: Record<string, Marca> }) {
  const [aberto, setAberto] = useState(false);
  const temReq = !!item.pre || !!item.co;
  return (
    <li className="border-b py-2 last:border-b-0" data-code={item.code}>
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          className="min-h-9 min-w-0 flex-1 text-left"
        >
          <span className="block text-sm font-medium leading-snug">{item.name}</span>
          <span className="block font-mono text-xs text-muted-foreground">
            {item.code} · {item.ch} h{temReq ? " · tem requisito" : ""}
          </span>
        </button>
        <MarcaBotoes item={item} marca={marca} />
      </div>
      {aberto && (
        <div className="mt-2 rounded-md border bg-card p-3">
          <Detalhe g={g} code={item.code} marcas={marcas} />
        </div>
      )}
    </li>
  );
}

export function Materias({ g, marcas, professores }: { g: Grade; marcas: Record<string, Marca>; professores: string[] }) {
  const [busca, setBusca] = useState("");
  const [soMarcadas, setSoMarcadas] = useState(false);
  const [limite, setLimite] = useState(30);
  const itens = [...g.itens.values()];
  const niveis = useMemo(() => {
    const m = new Map<number, Item[]>();
    for (const it of g.itens.values()) if (it.obrigatoria) m.set(it.nivel!, [...(m.get(it.nivel!) ?? []), it]);
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  }, [g]);
  const q = semAcento(busca.trim());
  const optativas = itens
    .filter((it) => !it.obrigatoria)
    .filter((it) => !soMarcadas || marcas[it.code])
    .filter((it) => !q || semAcento(`${it.code} ${it.name}`).includes(q));
  const chMarcada = itens.filter((it) => !it.obrigatoria && marcas[it.code]).reduce((a, it) => a + it.ch, 0);

  return (
    <div className="space-y-8">
      <p className="flex items-center gap-1 text-sm text-muted-foreground">
        Toque no nome para ver turmas e requisitos.
        <Info titulo="Como marcar as matérias">
          <p>
            <strong>Paguei</strong>: você já foi aprovado. <strong>Pagando</strong>: está cursando agora. <strong>Quero</strong>: optativa que
            pretende pagar. Tocar de novo tira a marca.
          </p>
          <p>As marcas valem para a árvore, o plano, os índices e a Party. O detalhe de cada matéria traz também a ementa e o que ela libera.</p>
        </Info>
      </p>
      <ProfessoresPreferidos preferidos={professores} />
      <section aria-labelledby="obrig" className="space-y-4">
        <h2 id="obrig" className="text-lg font-semibold">
          Obrigatórias, por semestre ideal
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {niveis.map(([n, its]) => (
            <div key={n} className="rounded-lg border bg-card/60 px-3 py-2" data-nivel={n}>
              <h3 className="flex items-baseline justify-between pt-1 text-sm font-semibold">
                <span>{n}º semestre</span>
                <span className="font-normal text-muted-foreground">
                  {its.length} {its.length === 1 ? "matéria" : "matérias"} · {its.reduce((a, it) => a + it.ch, 0)} h
                </span>
              </h3>
              <ul>
                {its.map((it) => (
                  <Linha key={it.code} g={g} item={it} marca={marcas[it.code]} marcas={marcas} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="opt" className="space-y-3">
        <h2 id="opt" className="text-lg font-semibold">
          Optativas
        </h2>
        <p className="text-sm text-muted-foreground">
          {itens.filter((it) => !it.obrigatoria).length} optativas nesta estrutura. Mínimo exigido: {g.estrutura.chOptMin} h. Marcadas (pagas,
          pagando ou quero): {chMarcada} h.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value);
              setLimite(30);
            }}
            placeholder="Buscar por nome ou código"
            aria-label="Buscar optativa"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm sm:w-80"
          />
          <label className="flex min-h-10 items-center gap-2 text-sm">
            <input type="checkbox" checked={soMarcadas} onChange={(e) => setSoMarcadas(e.target.checked)} className="size-4" />
            só as marcadas
          </label>
        </div>
        <ul className="rounded-lg border bg-card/60 px-3" data-lista="optativas">
          {optativas.slice(0, limite).map((it) => (
            <Linha key={it.code} g={g} item={it} marca={marcas[it.code]} marcas={marcas} />
          ))}
          {optativas.length === 0 && <li className="py-3 text-sm text-muted-foreground">Nenhuma optativa com esse filtro.</li>}
        </ul>
        {optativas.length > limite && (
          <button type="button" onClick={() => setLimite((l) => l + 60)} className="min-h-10 rounded-md border px-3 text-sm hover:bg-accent">
            Mostrar mais ({optativas.length - limite} restantes)
          </button>
        )}
      </section>
    </div>
  );
}
