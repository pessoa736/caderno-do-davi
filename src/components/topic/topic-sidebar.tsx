import { Link } from "@/components/ui/link";
import type { Subject } from "@/content/types";
import { subjectColor } from "@/content/registry";

/** Todos os tópicos da matéria por unidade, com o atual marcado. Usada na coluna e na gaveta. */
export function TopicList({ subject: s, current, className = "" }: { subject: Subject; current: string; className?: string }) {
  const pos = new Map(s.topics.map((t, i) => [t.slug, i]));
  return (
      <nav aria-label={`Tópicos de ${s.title}`} className={`space-y-4 text-sm ${className}`}>
        <Link href={`/${s.id}`} className={`block font-semibold leading-snug ${subjectColor[s.id]}`}>
          {s.title}
        </Link>
        {s.units
          .filter((u) => u.topics.length)
          .map((u) => (
            <div key={u.n} className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Unidade {u.n} · {u.title}
              </p>
              <ul className="space-y-0.5">
                {u.topics.map((slug) => {
                  const t = s.topics[pos.get(slug)!];
                  const here = slug === current;
                  return (
                    <li key={slug}>
                      <Link
                        href={`/${s.id}/${slug}`}
                        aria-current={here ? "page" : undefined}
                        className={`flex gap-2 rounded-md px-2 py-1.5 leading-snug hover:bg-accent ${here ? "bg-accent font-medium text-foreground" : "text-muted-foreground"}`}
                      >
                        <span className="w-5 shrink-0 text-right tabular-nums">{pos.get(slug)! + 1}.</span>
                        <span>{t.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
      </nav>
  );
}

/**
 * Coluna da esquerda, só do notebook largo para cima (xl, 1280 px). Abaixo disso a mesma lista
 * abre numa gaveta lateral (topic-drawers.tsx).
 */
export function TopicSidebar({ subject, current }: { subject: Subject; current: string }) {
  return (
    <aside aria-label={`Tópicos de ${subject.title}`} className="hidden xl:block">
      <TopicList subject={subject} current={current} className="sticky top-16 max-h-[calc(100dvh-5rem)] overflow-y-auto pb-6 pr-2 [scrollbar-width:thin]" />
    </aside>
  );
}
