"use client";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@/components/ui/link";
import { ChevronDown } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Info } from "@/components/ui/info";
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
import { Perguntas, PrimeiraVez, usePrimeiraVez, type Destino } from "./comeco";
import { Desfazer } from "./desfazer";

const ABAS = [
  { id: "materias", label: "Matérias" },
  { id: "arvore", label: "Árvore" },
  { id: "plano", label: "Plano" },
  { id: "indices", label: "Índices" },
];

export function GradeApp() {
  const st = useGrade();
  const [aba, setAba] = useState("materias");
  const [destino, setDestino] = useState<(Destino & { n: number }) | null>(null);
  const [pronto, setPronto] = useState(false);
  const [ajustes, setAjustes] = useState(false);
  const [primeira, terminarPrimeira] = usePrimeiraVez(st);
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
    setDestino(null);
    history.replaceState(null, "", "#" + id);
  };
  const responder = (d: Destino) => {
    ir(d.aba);
    setDestino((x) => ({ ...d, n: (x?.n ?? 0) + 1 }));
    if (!d.alvo) document.querySelector("[data-abas-grade]")?.scrollIntoView({ block: "start" });
  };
  const g = useMemo(() => montarGrade(estruturas[st.estrutura], componentes), [st.estrutura]);
  const e = g.estrutura;
  const ids = (Object.keys(estruturas) as EstruturaId[]).sort((a, b) => estruturas[a].nome.localeCompare(estruturas[b].nome, "pt-BR"));
  const dataConsulta = new Date(consulta.data + "T12:00:00").toLocaleDateString("pt-BR");
  const trocarEstrutura = (id: EstruturaId) => setGrade({ estrutura: id }, `Estrutura trocada para ${estruturas[id].nome}.`);

  return (
    <div className="space-y-6" data-grade-app data-grade-pronta={pronto || undefined}>
      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-x-8">
        <div className="contents lg:block lg:space-y-5">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold lg:text-3xl">Grade curricular de C&amp;T</h1>
            <p className="text-sm text-muted-foreground lg:text-base">Matérias, plano até o fim do curso e índices. Tudo fica só neste navegador.</p>
            <p className="text-sm">
              <Link href="/grade/party" className="font-medium underline underline-offset-2" data-link-party>
                Party da grade
              </Link>
              : monte o próximo semestre com os amigos.
            </p>
          </div>
          {/* na primeira visita a estrutura vem antes, porque é ela que diz quais são as matérias de cada semestre */}
          <div className={primeira ? "order-3" : "order-2"} data-depende>
            {primeira ? <PrimeiraVez g={g} st={st} pronto={terminarPrimeira} /> : <Perguntas g={g} st={st} ir={responder} />}
          </div>
        </div>

        <div className={primeira ? "order-2" : "order-3"} data-depende>
          {/* no celular, depois da primeira visita, estrutura e histórico ficam recolhidos: quase ninguém mexe neles de novo */}
          {!primeira && (
            <button
              type="button"
              aria-expanded={ajustes}
              onClick={() => setAjustes((x) => !x)}
              className="flex min-h-11 w-full items-center gap-2 rounded-lg border px-3 text-left text-sm hover:bg-accent lg:hidden"
              data-acao="ajustes"
            >
              <span className="min-w-0 flex-1">
                <span className="font-medium">{e.nome}</span>
                <span className="text-muted-foreground"> · trocar a estrutura ou ler o histórico</span>
              </span>
              <ChevronDown className={cn("size-4 shrink-0 transition-transform", ajustes && "rotate-180")} aria-hidden />
            </button>
          )}
          <div className={cn("space-y-4", !primeira && "pt-3 lg:pt-0", !primeira && !ajustes && "hidden lg:block")} data-ajustes>
            <div className="space-y-1.5">
              <div className="flex items-center gap-1">
                <label htmlFor="estrutura" className="text-sm font-medium">
                  Sua estrutura
                </label>
                <Info titulo="Sobre esta estrutura">
                  <p data-estrutura-info>
                    {e.turno} · estrutura {e.codigo}, em vigor desde {e.vigor} · {e.chTotal} h no total, {e.obrigatorias.reduce((a, o) => a + (componentes[o.code]?.ch ?? 0), 0)} h
                    obrigatórias ({e.obrigatorias.length} matérias), pelo menos {e.chOptMin} h de optativas e {e.chCompl} h de atividades complementares · prazo
                    padrão de {e.prazoPadrao} semestres. Fonte:{" "}
                    <a href={consulta.fonte} className="underline underline-offset-2" rel="noopener noreferrer">
                      SIGAA público
                    </a>
                    , consultado em {dataConsulta}. A estrutura pode mudar: confira no SIGAA antes de decidir.
                  </p>
                </Info>
              </div>
              <select
                id="estrutura"
                value={st.estrutura}
                onChange={(ev) => trocarEstrutura(ev.target.value as EstruturaId)}
                data-estrutura-select
                className="block min-h-11 w-full rounded-md border bg-background px-3 text-sm"
              >
                <optgroup label="Sem ênfase">
                  {ids.filter((id) => id.startsWith("generalista")).map((id) => (
                    <option key={id} value={id}>
                      {estruturas[id].nome}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Com ênfase">
                  {ids.filter((id) => !id.startsWith("generalista")).map((id) => (
                    <option key={id} value={id}>
                      {estruturas[id].nome}
                    </option>
                  ))}
                </optgroup>
              </select>
              <p className="text-xs text-muted-foreground">
                {e.turno} · {e.chTotal} h · prazo de {e.prazoPadrao} semestres
              </p>
            </div>
            <HistoricoPdf g={g} st={st} />
          </div>
        </div>
      </div>

      <Tabs value={aba} onValueChange={ir} className="scroll-mt-12 gap-4" data-abas-grade data-depende>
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
          <Materias g={g} marcas={st.marcas} professores={st.professores ?? []} />
        </TabsContent>
        <TabsContent value="arvore">
          <Arvore g={g} marcas={st.marcas} />
        </TabsContent>
        <TabsContent value="plano">
          <Plano g={g} st={st} destino={destino} />
        </TabsContent>
        <TabsContent value="indices">
          <Indices g={g} st={st} />
        </TabsContent>
      </Tabs>
      <Desfazer />
    </div>
  );
}
