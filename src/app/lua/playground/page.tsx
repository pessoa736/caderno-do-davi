import type { Metadata } from "next";
import { exemplos } from "@/content/playground";
import { subjects } from "@/content/registry";
import { Playground } from "@/components/playground/playground";

export const metadata: Metadata = {
  title: "Playground",
  description: "Um programa em Lua para mexer à vontade, com uma biblioteca por matéria e saída em gráfico ou em texto.",
};

export default function PlaygroundPage() {
  const grupos = subjects
    .map((s) => ({ materia: s.title, topicos: s.topics.filter((t) => `${s.id}/${t.slug}` in exemplos).map((t) => ({ id: `${s.id}/${t.slug}`, titulo: t.title })) }))
    .filter((g) => g.topicos.length);
  return (
    <div className="mx-auto max-w-6xl">
      <Playground grupos={grupos} />
    </div>
  );
}
