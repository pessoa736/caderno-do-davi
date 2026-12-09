"use client";
import { useEffect, useMemo, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { montarGrade } from "@/lib/grade";
import { setGrade, useGrade } from "@/lib/grade-store";
import { componentes, consulta, estruturas } from "@/content/grade/dados";
import type { EstruturaId } from "@/content/grade/tipos";
import { Materias } from "./materias";
import { Arvore } from "./arvore";
import { Plano } from "./plano";
import { Indices } from "./indices";
import { HistoricoPdf } from "./historico-pdf";

const ABAS = [
  { id: "materias", label: "Matérias" },
  { id: "arvore", label: "Árvore" },
  { id: "plano", label: "Plano" },
  { id: "indices", label: "Índices" },
];

export function GradeApp() {
  const st = useGrade();
  const [aba, setAba] = useState("materias");
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    const ler = () => {
      const h = location.hash.slice(1);
      if (ABAS.some((a) => a.id === h)) setAba(h);
    };
    ler();
    setPronto(true);
    window.addEventListener("hashchange", ler);
    return () => window.removeEventListener("hashchange", ler);
  }, []);
  const ir = (id: string) => {
    setAba(id);
    history.replaceState(null, "", "#" + id);
  };
  const g = useMemo(() => montarGrade(estruturas[st.estrutura], componentes), [st.estrutura]);
  const e = g.estrutura;
  const dataConsulta = new Date(consulta.data + "T12:00:00").toLocaleDateString("pt-BR");

  return (
    <div className="space-y-4" data-grade-pronta={pronto || undefined}>
      {/* no celular, um embaixo do outro; no computador, o PDF do histórico fica no canto direito, ao lado do resto */}
      <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-8 lg:gap-y-4 lg:space-y-0">
        <div className="space-y-2 lg:col-start-1">
          <h1 className="text-2xl font-bold lg:text-3xl">Grade curricular de C&amp;T</h1>
          <p className="text-sm text-muted-foreground lg:text-base">
            Bacharelado em Ciências e Tecnologia da UFRN, turno diurno. Veja as matérias, os pré-requisitos em árvore, monte um plano até o fim
            do curso e calcule seus índices. Tudo fica só neste navegador.
          </p>
        </div>

        <div className="lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:self-start">
          <HistoricoPdf g={g} st={st} />
        </div>

        <div role="radiogroup" aria-label="Estrutura curricular" className="grid grid-cols-2 gap-2 sm:inline-grid sm:w-auto lg:col-start-1">
          {(Object.keys(estruturas) as EstruturaId[]).map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={st.estrutura === id}
              data-estrutura={id}
              onClick={() => setGrade({ estrutura: id })}
              className={cn(
                "min-h-11 rounded-md border px-3 py-1.5 text-left text-sm leading-tight",
                st.estrutura === id ? "border-foreground bg-foreground text-background" : "hover:bg-accent",
              )}
            >
              {estruturas[id].nome}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground lg:col-start-1" data-estrutura-info>
          Estrutura {e.codigo}, em vigor desde {e.vigor} · {e.chTotal} h no total, {e.obrigatorias.reduce((a, o) => a + (componentes[o.code]?.ch ?? 0), 0)} h
          obrigatórias ({e.obrigatorias.length} matérias), pelo menos {e.chOptMin} h de optativas e {e.chCompl} h de atividades complementares · prazo
          padrão de {e.prazoPadrao} semestres. Fonte:{" "}
          <a href={consulta.fonte} className="underline underline-offset-2" rel="noopener noreferrer">
            SIGAA público
          </a>
          , consultado em {dataConsulta}. A estrutura pode mudar: confira no SIGAA antes de decidir.
        </p>
      </div>

      <Tabs value={aba} onValueChange={ir} className="gap-4">
        <div className="sticky top-12 z-30 -mx-3 border-b bg-background/95 px-3 py-2 backdrop-blur sm:-mx-4 sm:px-4">
          <TabsList className="grid h-11 w-full grid-cols-4 sm:inline-grid sm:w-auto">
            {ABAS.map((a) => (
              <TabsTrigger key={a.id} value={a.id} className="h-9 px-2 text-[13px] sm:px-4">
                {a.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="materias">
          <Materias g={g} marcas={st.marcas} />
        </TabsContent>
        <TabsContent value="arvore">
          <Arvore g={g} marcas={st.marcas} />
        </TabsContent>
        <TabsContent value="plano">
          <Plano g={g} st={st} />
        </TabsContent>
        <TabsContent value="indices">
          <Indices g={g} st={st} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
