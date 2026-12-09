import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSubject, subjects, subjectColor } from "@/content/registry";
import { ListaReferencias } from "@/components/referencia-abnt";
import { categorias } from "@/content/categorias";
import { MindMap } from "@/components/topic/mind-map";
import { UnitList } from "@/components/unit-list";
import { VideosDaMateria } from "@/components/video-revisao";
import { videosDa } from "@/content/videos";

export function generateStaticParams() {
  return subjects.map((s) => ({ subject: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ subject: string }> }): Promise<Metadata> {
  const s = getSubject((await params).subject);
  return { title: s?.title };
}

export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const s = getSubject((await params).subject);
  if (!s) notFound();
  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="max-w-3xl">
        <h1 className={`text-2xl font-bold lg:text-3xl ${subjectColor[s.id]}`}>{s.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {s.code}, {categorias[s.category].nome.toLowerCase()}, cursada em 2026.2
        </p>
      </div>
      <section>
        <h2 className="mb-2 font-semibold">Mapa da matéria</h2>
        <MindMap
          root={{
            label: s.short,
            children: s.units
              .filter((u) => u.topics.length)
              .map((u) => ({
                label: `Unidade ${u.n}`,
                note: u.title,
                children: u.topics.map((slug) => s.topics.find((t) => t.slug === slug)!.mindmap),
              })),
          }}
          initialDepth={1}
        />
      </section>
      <VideosDaMateria videos={videosDa(s.id)} />
      <section className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold">Por unidade</h2>
          <Link href={`/revisao?materia=${s.id}`} className="text-sm font-medium underline underline-offset-2">
            Revisar a matéria toda
          </Link>
        </div>
        <UnitList subject={s} />
      </section>
      <section aria-labelledby="fontes" className="max-w-3xl space-y-3 border-t pt-4 text-sm">
        <h2 id="fontes" className="font-semibold">
          Referências
        </h2>
        <p data-motivo-legal className="text-muted-foreground">
          Por motivos legais, não usei os materiais disponibilizados pelos professores da turma, como slides, listas, provas e notas de aula: só as obras da bibliografia abaixo. O texto foi escrito por mim, com ajuda de IA, a partir delas, sem copiar trechos. A divisão em unidades segue o programa público da disciplina no SIGAA.
        </p>
        <ListaReferencias referencias={s.referencias} />
        <p className="text-xs text-muted-foreground">Referências no formato da ABNT NBR 6023:2018.</p>
      </section>
    </div>
  );
}
