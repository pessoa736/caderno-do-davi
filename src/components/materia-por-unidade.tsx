"use client";
import { useState } from "react";
import { Link } from "@/components/ui/link";
import type { MindNode } from "@/content/types";
import { MindMap } from "@/components/topic/mind-map";
import { Chip, alternar } from "@/components/ui/chip";

export interface UnidadeDaMateria {
  n: number;
  title: string;
  mapa: MindNode[]; // o mapa mental de cada tópico; vazio = unidade ainda sem tópico no site
  lista: React.ReactNode; // a seção com os tópicos, já pronta no servidor
}

/**
 * Página da matéria com recorte por unidade: a escolha vale para o mapa, para a lista de tópicos e
 * para o atalho da Revisão. Nada escolhido = tudo. Não é salva (ROADMAP, Etapa F): recarregou, volta tudo.
 * Todas as seções vão no HTML e as de fora do recorte ficam escondidas: sem JS, a página mostra tudo.
 */
export function MateriaPorUnidade({ materia, short, unidades, meio }: { materia: string; short: string; unidades: UnidadeDaMateria[]; meio?: React.ReactNode }) {
  const [sel, setSel] = useState<Set<number>>(new Set());
  const comTopico = unidades.filter((u) => u.mapa.length);
  const dentro = (u: UnidadeDaMateria) => !sel.size || sel.has(u.n);
  const ns = [...sel].sort((a, b) => a - b);
  return (
    <div className="space-y-6 lg:space-y-8">
      {comTopico.length > 1 && (
        <section aria-label="Escolher unidades" data-recorte className="space-y-2">
          <h2 className="text-sm font-semibold">O que mostrar</h2>
          <div className="flex flex-wrap gap-2">
            <Chip on={!sel.size} onClick={() => setSel(new Set())}>
              Tudo
            </Chip>
            {comTopico.map((u) => (
              <Chip key={u.n} on={sel.has(u.n)} onClick={() => setSel(alternar(sel, u.n))}>
                Unidade {u.n}: {u.title}
              </Chip>
            ))}
          </div>
        </section>
      )}
      <section data-mapa-materia>
        <h2 className="mb-2 font-semibold">Mapa da matéria</h2>
        <MindMap
          key={ns.join()}
          root={{ label: short, children: comTopico.filter(dentro).map((u) => ({ label: `Unidade ${u.n}`, note: u.title, children: u.mapa })) }}
          initialDepth={ns.length === 1 ? 2 : 1}
        />
      </section>
      {meio}
      <section className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold">Por unidade</h2>
          <Link data-revisar href={`/revisao?materia=${materia}${ns.length ? `&unidade=${ns.join(",")}` : ""}`} className="text-sm font-medium underline underline-offset-2">
            {ns.length ? (ns.length === 1 ? "Revisar a unidade escolhida" : "Revisar as unidades escolhidas") : "Revisar a matéria toda"}
          </Link>
        </div>
        <div className="space-y-5">
          {unidades.map((u) => (
            <div key={u.n} hidden={!dentro(u)}>
              {u.lista}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
