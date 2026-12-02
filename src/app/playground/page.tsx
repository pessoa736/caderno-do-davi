import Link from "next/link";
import type { Metadata } from "next";
import { problems } from "@/content/problems";
import { subjects, subjectColor } from "@/content/registry";
import { Badge } from "@/components/ui/badge";
import { SolvedMark } from "@/components/playground/solved-mark";

export const metadata: Metadata = { title: "Playground" };

export default function PlaygroundIndex() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Playground</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Problemas em JavaScript que transformam a teoria em algoritmo. Seu código roda no seu navegador; o servidor só confere as respostas dos testes ocultos. API pública
          em <code className="rounded bg-muted px-1">/api/problems</code>.
        </p>
      </div>
      {subjects.map((s) => (
        <section key={s.id} className="space-y-3">
          <h2 className={`text-lg font-semibold ${subjectColor[s.id]}`}>{s.title}</h2>
          {s.topics.map((t) => {
            const ps = problems.filter((p) => p.subject === s.id && p.topic === t.slug);
            if (!ps.length) return null;
            return (
              <div key={t.slug} className="space-y-1.5">
                <h3 className="text-sm text-muted-foreground">{t.title}</h3>
                {ps.map((p) => (
                  <Link key={p.id} href={`/playground/${p.id}`} className="flex items-center gap-2 rounded-lg border p-3 text-sm hover:bg-accent/50">
                    <SolvedMark id={p.id} />
                    <span className="mr-auto font-medium">{p.title}</span>
                    <Badge variant="outline">{"●".repeat(p.difficulty) + "○".repeat(3 - p.difficulty)}</Badge>
                  </Link>
                ))}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
