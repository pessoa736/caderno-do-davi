"use client";
import Link from "next/link";
import { dueIds, useProgress } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Brain } from "lucide-react";

export function HomeReview() {
  const s = useProgress();
  const due = dueIds(s).length;
  const total = Object.keys(s.cards).length;
  const solved = Object.keys(s.solved).length;
  return (
    <div className="flex items-center gap-3 rounded-xl border p-3">
      <Brain className="size-8 shrink-0 text-muted-foreground" />
      <div className="mr-auto text-sm">
        {total === 0 ? (
          <span>Faça o quiz de qualquer tópico. As questões que você errar voltam na Revisão hoje; as que acertar voltam em alguns dias, cada vez mais espaçadas.</span>
        ) : (
          <span>
            <strong>{due}</strong> {due === 1 ? "questão vence" : "questões vencem"} hoje · {total} no baralho · {solved} problemas resolvidos
          </span>
        )}
      </div>
      {due > 0 && (
        <Button asChild size="sm">
          <Link href="/revisao">Revisar</Link>
        </Button>
      )}
    </div>
  );
}
