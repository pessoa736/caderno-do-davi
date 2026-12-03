import Link from "next/link";
import { subjects, upcoming, subjectColor } from "@/content/registry";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UnitList } from "@/components/unit-list";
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
          <UnitList subject={s} compact />
        </section>
      ))}

      {upcoming.length > 0 && (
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
      )}
    </div>
  );
}
