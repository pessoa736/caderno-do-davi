import { Link } from "@/components/ui/link";
import type { Metadata } from "next";
import { problems } from "@/content/problems";
import { luaSpecs } from "@/content/problems/lua";
import { subjects, subjectColor } from "@/content/registry";
import { Badge } from "@/components/ui/badge";
import { SolvedMark } from "@/components/playground/solved-mark";
import { CartaoPlayground } from "@/components/playground/cartao";

export const metadata: Metadata = { title: "Lua Lab" };

export default function PlaygroundIndex() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Lua Lab</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Extra de cada tópico: transformar a conta em algoritmo, em Lua. Monte o programa tocando em blocos (alguns são armadilhas), leia a ideia em pseudocódigo, ache
          o erro num programa quase certo ou escreva no editor. Tudo roda e é conferido no seu navegador, sem servidor.
        </p>
      </div>
      <CartaoPlayground texto="Programas abertos, um por tópico, com uma biblioteca por matéria: mude os números e veja o gráfico mudar." />
      {subjects.filter((s) => problems.some((p) => p.subject === s.id && luaSpecs[p.id])).map((s) => (
        <section key={s.id} className="space-y-3">
          <h2 className={`text-lg font-semibold ${subjectColor[s.id]}`}>{s.title}</h2>
          {s.topics.map((t) => {
            const ps = problems.filter((p) => p.subject === s.id && p.topic === t.slug && luaSpecs[p.id]);
            if (!ps.length) return null;
            return (
              <div key={t.slug} className="space-y-1.5">
                <h3 className="text-sm text-muted-foreground">{t.title}</h3>
                {ps.map((p) => (
                  <Link key={p.id} href={`/lua/${p.id}`} className="flex items-center gap-2 rounded-lg border p-3 text-sm hover:bg-accent/50">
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
