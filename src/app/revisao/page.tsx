import type { Metadata } from "next";
import { subjects } from "@/content/registry";
import { ReviewSession } from "@/components/review-session";

export const metadata: Metadata = { title: "Revisão espaçada" };

export default function ReviewPage() {
  // Todas as questões, com origem — o cliente filtra as vencidas e intercala as matérias.
  const pool = subjects.flatMap((s) => s.topics.flatMap((t) => t.quiz.map((q) => ({ q, from: `${s.short} · ${t.title}`, href: `/${s.id}/${t.slug}` }))));
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Revisão de hoje</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Questões que você já viu voltam em intervalos crescentes (1, 3, 7, 16, 35 dias) quando acerta, e voltam hoje quando erra. As matérias vêm misturadas de propósito:
          intercalar obriga você a escolher o método, não só a executá-lo.
        </p>
      </div>
      <ReviewSession pool={pool} />
    </div>
  );
}
