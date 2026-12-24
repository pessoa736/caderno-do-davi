import type { Metadata } from "next";
import { subjects, subjectColor } from "@/content/registry";
import { exercises } from "@/content/exercises";
import { ReviewSession, type ReviewSubject, type TopicoDaRevisao } from "@/components/review-session";

export const metadata: Metadata = { title: "Revisão" };

export default function ReviewPage() {
  // Todas as questões, com matéria e unidade: o cliente filtra pelo recorte e pelas que vencem hoje.
  // Dos exercícios vai só o id: o texto deles é baixado quando a pessoa começa uma sessão com exercícios.
  const topicos: TopicoDaRevisao[] = subjects.flatMap((s) =>
    s.topics.map((t) => ({
      from: `${s.short} · ${t.title}`,
      href: `/${s.id}/${t.slug}`,
      subject: s.id,
      unit: s.units.find((u) => u.topics.includes(t.slug))!.n,
      questoes: t.quiz,
      exercicios: (exercises[`${s.id}/${t.slug}`] ?? []).map((ex) => ex.id),
    })),
  );
  const meta: ReviewSubject[] = subjects.map((s) => ({
    id: s.id,
    short: s.short,
    color: subjectColor[s.id],
    units: s.units.filter((u) => u.topics.length).map((u) => ({ n: u.n, title: u.title })),
  }));
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Revisão</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Escolha o que revisar: tudo, uma matéria, algumas unidades dela, ou a mesma unidade em todas as matérias. Vem tudo misturado de
          propósito, porque intercalar obriga você a escolher o método, não só a executá-lo. Quem acerta volta em 1, 3, 7, 16 e 35 dias;
          quem erra volta hoje.
        </p>
      </div>
      <ReviewSession topicos={topicos} subjects={meta} />
    </div>
  );
}
