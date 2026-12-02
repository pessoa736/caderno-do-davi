import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSubject, subjects, subjectColor } from "@/content/registry";
import { MindMap } from "@/components/topic/mind-map";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TopicProgress } from "@/components/topic-progress";
import { luaSpecs } from "@/content/problems/lua";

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
    <div className="space-y-6">
      <div>
        <h1 className={`text-2xl font-bold ${subjectColor[s.id]}`}>{s.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>
        <p className="mt-1 text-xs text-muted-foreground">Base: {s.reference}</p>
      </div>
      <section>
        <h2 className="mb-2 font-semibold">Mapa da matéria</h2>
        <MindMap root={{ label: s.short, children: s.topics.map((t) => ({ ...t.mindmap, label: t.mindmap.label })) }} initialDepth={1} />
      </section>
      <section className="grid gap-2">
        {s.topics.map((t, i) => (
          <Link key={t.slug} href={`/${s.id}/${t.slug}`}>
            <Card className="gap-1 py-3 hover:bg-accent/50">
              <CardHeader className="px-4">
                <CardTitle className="flex items-center justify-between gap-2 text-base">
                  <span>
                    <span className="mr-2 text-muted-foreground">{i + 1}.</span>
                    {t.title}
                  </span>
                  <TopicProgress k={`${s.id}/${t.slug}`} problemIds={t.problemIds.filter((id) => luaSpecs[id])} />
                </CardTitle>
                <CardDescription>{t.summary}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
