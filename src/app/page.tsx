import Link from "next/link";
import { subjects, upcoming, subjectColor } from "@/content/registry";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TopicProgress } from "@/components/topic-progress";
import { luaSpecs } from "@/content/problems/lua";
import { HomeReview } from "@/components/home-review";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Semestre 2026.2 — ECT/UFRN</h1>
        <p className="text-sm text-muted-foreground">
          Cada tópico segue a mesma trilha: <strong>prever → entender → ver resolvido → manipular → recuperar → programar</strong>. Não pule o
          palpite inicial nem o quiz: é ali que o aprendizado acontece.{" "}
          <Link href="/metodologia" className="underline underline-offset-2">
            Por quê?
          </Link>
        </p>
        <p className="rounded-md border-l-4 border-primary/40 bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
          <strong className="text-foreground">Aviso:</strong> este site não tem todas as matérias da ECT. Só entram as que estou cursando neste
          semestre, e a ordem das matérias e dos tópicos segue a ordem em que as estou cursando, não a grade completa do curso.
        </p>
      </section>

      <HomeReview />

      {subjects.map((s) => (
        <section key={s.id} className="space-y-2">
          <div className="flex items-baseline justify-between">
            <h2 className={`text-lg font-semibold ${subjectColor[s.id]}`}>
              <Link href={`/${s.id}`}>{s.title}</Link>
            </h2>
            <span className="text-xs text-muted-foreground">{s.topics.length} tópicos</span>
          </div>
          <div className="grid gap-2">
            {s.topics.map((t, i) => (
              <Link key={t.slug} href={`/${s.id}/${t.slug}`}>
                <Card className="gap-1 py-3 transition-colors hover:bg-accent/50">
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
          </div>
        </section>
      ))}

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-muted-foreground">Em breve</h2>
        <Card className="py-3">
          <CardContent className="flex flex-wrap gap-2 px-4">
            {upcoming.map((u) => (
              <Badge key={u} variant="secondary">
                {u}
              </Badge>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
