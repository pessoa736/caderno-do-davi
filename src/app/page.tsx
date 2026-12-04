import Link from "next/link";
import { emBreve, subjects } from "@/content/registry";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HomeReview } from "@/components/home-review";
import { SubjectCard } from "@/components/subject-card";
import { CategoriaLegenda } from "@/components/categoria-legenda";
import { categorias } from "@/content/categorias";
import { cn } from "@/lib/utils";

// Home (ROADMAP F.1): a revisão do dia no topo e um cartão por matéria. Os tópicos ficam só na
// página da matéria, para a home não crescer a cada tópico novo.
// Do notebook para cima, a revisão sobe para o lado do texto de abertura e os cartões viram grade.
export default function Home() {
  return (
    <div className="space-y-8 lg:space-y-10">
      <section className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end lg:gap-10 lg:space-y-0">
        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Semestre 2026.2 — ECT/UFRN</h1>
          <p className="text-sm lg:text-base">
            Meu caderno de estudo das matérias que estou cursando. Fiz para mim; se ajudar algum colega, melhor ainda.
          </p>
          <p className="text-sm text-muted-foreground lg:text-base">
            Cada tópico segue a mesma trilha: <strong>prever → entender → ver resolvido → manipular → recuperar</strong>, e no fim,
            se quiser, programar a conta em Lua. Não pule o palpite inicial nem o quiz: é ali que o aprendizado acontece.{" "}
            <Link href="/metodologia" className="underline underline-offset-2">
              Por quê?
            </Link>
          </p>
          <p className="rounded-md border-l-4 border-primary/40 bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
            <strong className="text-foreground">Aviso:</strong> este não é um site de todas as matérias da ECT. Entram só as que
            estou cursando, na ordem em que as curso, não na da grade do curso, e nem todo o conteúdo delas está aqui ainda: dou
            prioridade às matérias e unidades em que estou com mais dificuldade, marcadas com Foco. As que já cursei estão em Em breve, no fim da página.
            Os professores citados não participaram do site: o nome de cada um só indica com quem cursei a matéria.
          </p>
        </div>
        <HomeReview />
      </section>

      <section aria-labelledby="materias" className="space-y-3">
        <div className="space-y-1.5">
          <h2 id="materias" className="text-lg font-semibold">
            Matérias
          </h2>
          <CategoriaLegenda />
          <p data-aviso-permissao="no-ar" className="text-xs text-muted-foreground">
            Estou pedindo aos professores destas matérias permissão para usar o material da turma e o nome deles. Se alguém não autorizar, o que for dele sai do site.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {subjects.map((s) => (
            <SubjectCard key={s.id} subject={s} />
          ))}
        </div>
      </section>

      {emBreve.length > 0 && (
        <section aria-labelledby="em-breve" className="space-y-2">
          <div>
            <h2 id="em-breve" className="text-lg font-semibold">
              Em breve
            </h2>
            <p className="text-sm text-muted-foreground">Matérias que já cursei e que ainda vão ganhar página aqui. Antes de cada uma entrar, ainda vou pedir permissão aos professores dela. O contorno segue a legenda de Matérias.</p>
          </div>
          <Card className="py-3">
            <CardContent className="space-y-3 px-4">
              {emBreve.map((g) => (
                <div key={g.periodo} className="space-y-1.5 sm:flex sm:items-baseline sm:gap-4 sm:space-y-0">
                  <h3 className="shrink-0 text-sm font-medium text-muted-foreground sm:w-16">{g.periodo}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {g.materias.map((m) => (
                      <li key={m.title}>
                        <Badge variant="outline" data-categoria={m.category} className={cn("whitespace-normal text-left", categorias[m.category].borda)}>
                          {m.title}
                          <span className="sr-only">, {categorias[m.category].nome.toLowerCase()}</span>
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}
