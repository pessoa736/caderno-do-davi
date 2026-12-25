import { Link } from "@/components/ui/link";
import type { Subject, Topic } from "@/content/types";
import { Linha } from "@/lib/md";

/** Tópicos da mesma matéria que vêm antes, com o título e o link. */
export function TopicosAntes({ subject, topic, className }: { subject: Subject; topic: Topic; className?: string }) {
  const antes = (topic.prerequisites ?? []).flatMap((slug) => subject.topics.filter((t) => t.slug === slug));
  if (!antes.length) return null;
  return (
    <p className={className}>
      Vem depois de{" "}
      {antes.map((t, i) => (
        <span key={t.slug}>
          {i > 0 && (i === antes.length - 1 ? " e " : ", ")}
          <Link href={`/${subject.id}/${t.slug}`} className="underline underline-offset-2 hover:text-foreground">
            {t.title}
          </Link>
        </span>
      ))}
      .
    </p>
  );
}

/** Os lembretes de um tópico: o nome da ideia e uma linha dizendo o que ela é. */
export function Lembretes({ itens }: { itens: Topic["antes"] }) {
  return (
    <dl className="space-y-1.5">
      {itens.map((a) => (
        <div key={a.tema}>
          <dt className="font-medium"><Linha text={a.tema} /></dt>
          <dd className="text-muted-foreground"><Linha text={a.lembrete} /></dd>
        </div>
      ))}
    </dl>
  );
}

/** "Antes de começar" do tópico: fechado, para quem já sabe passar direto. */
export function AntesDeComecar({ subject, topic }: { subject: Subject; topic: Topic }) {
  return (
    <details id="ler-antes" className="scroll-mt-32 rounded-lg border px-3 py-2 text-sm">
      <summary className="cursor-pointer font-medium">Antes de começar: o que é bom lembrar</summary>
      <div className="mt-2 space-y-2">
        <TopicosAntes subject={subject} topic={topic} className="text-muted-foreground" />
        <Lembretes itens={topic.antes} />
      </div>
    </details>
  );
}

/** Tópico zero da matéria: tudo o que ela supõe que a pessoa sabe, tópico a tópico, sem repetir. */
export function DoZero({ subject }: { subject: Subject }) {
  const visto = new Set<string>();
  const grupos = subject.units
    .flatMap((u) => u.topics)
    .map((slug) => subject.topics.find((t) => t.slug === slug)!)
    .map((t) => ({ t, itens: t.antes.filter((a) => !visto.has(a.tema) && visto.add(a.tema)) }))
    .filter((g) => g.itens.length);
  return (
    <details id="do-zero" className="max-w-3xl scroll-mt-20 rounded-lg border px-3 py-2 text-sm">
      <summary className="cursor-pointer font-medium">
        <h2 className="inline">Começando do zero</h2>: o que a matéria supõe que você já viu
      </summary>
      <p className="mt-2 text-muted-foreground">Um lembrete por linha, na ordem das aulas. Se algum não fizer sentido, comece por ele.</p>
      <div className="mt-3 space-y-4">
        {grupos.map(({ t, itens }) => (
          <section key={t.slug} className="space-y-1.5">
            <h3 className="font-semibold">
              Para{" "}
              <Link href={`/${subject.id}/${t.slug}`} className="underline underline-offset-2">
                {t.title}
              </Link>
            </h3>
            <Lembretes itens={itens} />
          </section>
        ))}
      </div>
    </details>
  );
}
