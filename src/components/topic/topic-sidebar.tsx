import Link from "next/link";
import type { Subject } from "@/content/types";
import { subjectColor } from "@/content/registry";

/**
 * Navegação lateral do tópico, só do notebook largo para cima (xl, 1280 px): todos os tópicos da
 * matéria por unidade, com o atual marcado. No celular a navegação continua sendo a página da
 * matéria e os links de anterior e próximo no fim do tópico.
 */
export function TopicSidebar({ subject: s, current }: { subject: Subject; current: string }) {
  const pos = new Map(s.topics.map((t, i) => [t.slug, i]));
  return (
    <aside aria-label={`Tópicos de ${s.title}`} className="hidden xl:block">
      <nav className="sticky top-16 max-h-[calc(100dvh-5rem)] space-y-4 overflow-y-auto pb-6 pr-2 text-sm [scrollbar-width:thin]">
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
                        <span className="w-5 shrink-0 text-right tabular-nums opacity-70">{pos.get(slug)! + 1}.</span>
                        <span>{t.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
      </nav>
    </aside>
  );
}
