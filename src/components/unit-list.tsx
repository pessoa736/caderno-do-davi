import Link from "next/link";
import type { Subject } from "@/content/types";
import { luaSpecs } from "@/content/problems/lua";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TopicProgress } from "@/components/topic-progress";

const FOCO = { alta: "Foco", media: "Atenção" } as const;

/**
 * Tópicos da matéria agrupados por unidade do SIGAA, com o foco e o que ainda falta
 * no site. `compact` (home) esconde as lacunas e mostra só os tópicos.
 */
export function UnitList({ subject: s, compact = false }: { subject: Subject; compact?: boolean }) {
  const pos = new Map(s.topics.map((t, i) => [t.slug, i]));
  return (
    <div className="space-y-5">
      {s.units.map((u) => {
        if (compact && !u.topics.length) return null;
        return (
          <section key={u.n} id={compact ? undefined : `unidade-${u.n}`} className="scroll-mt-16 space-y-2">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <h3 className="text-sm font-semibold">
                Unidade {u.n} · {u.title}
              </h3>
              {u.focus && (
                <span
                  className={`rounded px-1.5 py-0.5 text-xs font-medium ${u.focus === "alta" ? "bg-destructive/15 text-destructive" : "bg-muted text-foreground"}`}
                >
                  {FOCO[u.focus]}
                </span>
              )}
              {!compact && u.topics.length > 0 && (
                <Link href={`/revisao?materia=${s.id}&unidade=${u.n}`} className="ml-auto text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
                  Revisar a unidade
                </Link>
              )}
            </div>
            {u.topics.length > 0 && (
              <div className="grid gap-2 lg:grid-cols-2 2xl:grid-cols-3">
                {u.topics.map((slug) => {
                  const i = pos.get(slug)!;
                  const t = s.topics[i];
                  return (
                    <Link key={slug} href={`/${s.id}/${slug}`} className="block h-full">
                      <Card className="h-full gap-1 py-3 transition-colors hover:bg-accent/50">
                        <CardHeader className="px-4">
                          <CardTitle className="flex items-center justify-between gap-2 text-base">
                            <span>
                              <span className="mr-2 text-muted-foreground">{i + 1}.</span>
                              {t.title}
                            </span>
                            <TopicProgress k={`${s.id}/${slug}`} problemIds={t.problemIds.filter((id) => luaSpecs[id])} />
                          </CardTitle>
                          <CardDescription>{t.summary}</CardDescription>
                        </CardHeader>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            )}
            {!compact && u.missing?.length ? (
              <p className="text-xs text-muted-foreground">
                <strong className="font-medium">Ainda não está no site:</strong> {u.missing.join("; ")}.
              </p>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
