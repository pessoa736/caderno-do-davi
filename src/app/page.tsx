import Link from "next/link";
import { subjects, upcoming } from "@/content/registry";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HomeReview } from "@/components/home-review";
import { SubjectCard } from "@/components/subject-card";

// Home (ROADMAP F.1): a revisão do dia no topo e um cartão por matéria. Os tópicos ficam só na
// página da matéria, para a home não crescer a cada tópico novo.
// Do notebook para cima, a revisão sobe para o lado do texto de abertura e os cartões viram grade.
export default function Home() {
  return (
    <div className="space-y-8 lg:space-y-10">
      <section className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end lg:gap-10 lg:space-y-0">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Semestre 2026.2 — ECT/UFRN</h1>
          <p className="text-sm text-muted-foreground lg:text-base">
            Cada tópico segue a mesma trilha: <strong>prever → entender → ver resolvido → manipular → recuperar</strong>, e no fim,
            se quiser, programar a conta em Lua. Não pule o palpite inicial nem o quiz: é ali que o aprendizado acontece.{" "}
            <Link href="/metodologia" className="underline underline-offset-2">
              Por quê?
            </Link>
          </p>
          <p className="rounded-md border-l-4 border-primary/40 bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
            <strong className="text-foreground">Aviso:</strong> este site não tem todas as matérias da ECT. Só entram as que estou cursando neste
            semestre, e a ordem das matérias e dos tópicos segue a ordem em que as estou cursando, não a grade completa do curso.
          </p>
        </div>
        <HomeReview />
      </section>

      <section aria-labelledby="materias" className="space-y-3">
        <h2 id="materias" className="text-lg font-semibold">
          Matérias
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {subjects.map((s) => (
            <SubjectCard key={s.id} subject={s} />
          ))}
        </div>
      </section>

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
