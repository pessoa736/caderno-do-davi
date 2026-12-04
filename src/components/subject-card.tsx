import Link from "next/link";
import type { Subject } from "@/content/types";
import { docentes, subjectBg, subjectColor } from "@/content/registry";
import { categorias } from "@/content/categorias";
import { cn } from "@/lib/utils";
import { luaSpecs } from "@/content/problems/lua";
import { exercises } from "@/content/exercises";
import { SubjectProgress, type TopicRef } from "@/components/subject-progress";

/**
 * Cartão de uma matéria na home (ROADMAP F.1). O título é o link principal e cobre o cartão
 * inteiro; o "Continuar" do progresso fica por cima dele, então não há link dentro de link.
 * No lugar da "próxima prova" entra a unidade em foco: o site é público e não mostra datas de prova.
 */
export function SubjectCard({ subject: s }: { subject: Subject }) {
  const topics: TopicRef[] = s.topics.map((t) => ({
    key: `${s.id}/${t.slug}`,
    title: t.title,
    lua: t.problemIds.filter((id) => luaSpecs[id]),
  }));
  const units = s.units.filter((u) => u.topics.length).length;
  const questions = s.topics.reduce((n, t) => n + t.quiz.length, 0);
  const exs = s.topics.reduce((n, t) => n + (exercises[`${s.id}/${t.slug}`]?.length ?? 0), 0);
  // todas as unidades em foco alto; sem nenhuma, as de atenção
  const alta = s.units.filter((u) => u.focus === "alta");
  const focus = alta.length ? alta : s.units.filter((u) => u.focus === "media");
  const level = alta.length ? "alta" : "media";

  return (
    <article
      data-categoria={s.category}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-xl bg-card transition-colors focus-within:ring-2 focus-within:ring-ring hover:bg-accent/40",
        categorias[s.category].borda,
      )}
    >
      <div className={`h-1 ${subjectBg[s.id]}`} aria-hidden />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <h3 className={`text-lg font-semibold leading-snug ${subjectColor[s.id]}`}>
            <Link href={`/${s.id}`} className="outline-none after:absolute after:inset-0 after:content-['']">
              {s.title}
            </Link>
          </h3>
          <p className="text-xs text-muted-foreground">
            {categorias[s.category].nome}, com {docentes(s)}
          </p>
          <p className="line-clamp-2 text-sm text-muted-foreground">{s.description}</p>
        </div>
        <p className="text-xs text-muted-foreground">
          {s.topics.length} {s.topics.length === 1 ? "tópico" : "tópicos"} em {units} {units === 1 ? "unidade" : "unidades"},{" "}
          {questions} questões{exs > 0 ? ` e ${exs} exercícios` : ""}
        </p>
        {focus.length > 0 && (
          <div className="flex items-start gap-2 text-sm">
            <span
              className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${level === "alta" ? "bg-destructive/15 text-destructive" : "bg-muted text-foreground"}`}
            >
              {level === "alta" ? "Foco" : "Atenção"}
            </span>
            <ul className="space-y-0.5">
              {focus.map((u) => (
                <li key={u.n}>
                  Unidade {u.n}, {u.title}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-auto">
          <SubjectProgress topics={topics} barClass={subjectBg[s.id]} />
        </div>
      </div>
    </article>
  );
}
