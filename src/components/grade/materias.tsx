"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Grade, Item } from "@/lib/grade";
import { niveis, semestreInteiro } from "@/lib/grade-resumo";
import { lerGradeSalva, setGrade, type Marca } from "@/lib/grade-store";
import { Info } from "@/components/ui/info";
import { cn } from "@/lib/utils";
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
          className="min-h-9 min-w-0 flex-1 text-left pointer-coarse:min-h-11"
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

/** Um semestre ideal. O que já está todo pago começa recolhido: sobra na tela o que ainda pede uma decisão. */
function Nivel({ g, n, its, marcas, fechado, alternar }: { g: Grade; n: number; its: Item[]; marcas: Record<string, Marca>; fechado: boolean; alternar: () => void }) {
  const pagas = its.filter((it) => marcas[it.code] === "feita").length;
  const tudo = pagas === its.length;
  return (
    <div className="self-start rounded-lg border bg-card/60 px-3 py-1" data-nivel={n}>
      <div className="flex items-center gap-2">
        <h3 className="min-w-0 flex-1">
          <button type="button" aria-expanded={!fechado} onClick={alternar} className="flex min-h-11 w-full items-center gap-2 text-left" data-acao="abrir-nivel">
            <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", fechado && "-rotate-90")} aria-hidden />
            <span className="text-sm font-semibold">{n}º semestre</span>
            <span className="text-sm text-muted-foreground" data-nivel-resumo>
              {tudo ? "tudo pago" : pagas ? `${pagas} de ${its.length} pagas` : `${its.length} ${its.length === 1 ? "matéria" : "matérias"} · ${its.reduce((a, it) => a + it.ch, 0)} h`}
            </span>
          </button>
        </h3>
        {!tudo && (
          <button
            type="button"
            onClick={() => setGrade({ marcas: semestreInteiro(its, marcas) }, `${n}º semestre inteiro, marcado como pago.`)}
            className="min-h-9 shrink-0 rounded-md border px-2.5 text-xs font-medium text-muted-foreground hover:bg-accent pointer-coarse:min-h-11"
            data-acao="paguei-tudo"
          >
            Paguei tudo
          </button>
        )}
      </div>
      {!fechado && (
        <ul className="border-t">
          {its.map((it) => (
            <Linha key={it.code} g={g} item={it} marca={marcas[it.code]} marcas={marcas} />
          ))}
        </ul>
      )}
    </div>
  );
}

export function Materias({ g, marcas, professores }: { g: Grade; marcas: Record<string, Marca>; professores: string[] }) {
  const [busca, setBusca] = useState("");
  const [soMarcadas, setSoMarcadas] = useState(false);
  const [limite, setLimite] = useState(30);
  const itens = [...g.itens.values()];
  const semestres = useMemo(() => niveis(g), [g]);
  // recolhido só o que já estava pago quando a aba abriu: marcar a última matéria não some com a lista debaixo do dedo
  const [fechados, setFechados] = useState<ReadonlySet<number>>(new Set());
  useEffect(() => {
    const m = lerGradeSalva().marcas;
    setFechados(new Set(semestres.filter(([, its]) => its.every((it) => m[it.code] === "feita")).map(([n]) => n)));
  }, [semestres]);
  const alternar = (n: number) =>
    setFechados((s) => {
      const t = new Set(s);
      if (!t.delete(n)) t.add(n);
      return t;
    });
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
          {semestres.map(([n, its]) => (
            <Nivel key={n} g={g} n={n} its={its} marcas={marcas} fechado={fechados.has(n)} alternar={() => alternar(n)} />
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
