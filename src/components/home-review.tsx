"use client";
import { Link } from "@/components/ui/link";
import { dueIds, ehExercicio, useProgress } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Brain } from "lucide-react";

const conta = (n: number, um: string, varios: string) => (n ? `${n} ${n === 1 ? um : varios}` : "");

export function HomeReview() {
  const s = useProgress();
  const due = dueIds(s);
  const total = Object.keys(s.cards).length;
  const solved = Object.keys(s.solved).length;
  const nEx = due.filter(ehExercicio).length;
  const nQ = due.length - nEx;
  const quais = [conta(nQ, "questão", "questões"), conta(nEx, "exercício", "exercícios")].filter(Boolean).join(" e ");
  return (
    <div className="flex items-center gap-3 rounded-xl border p-3">
      <Brain className="size-8 shrink-0 text-muted-foreground" />
      <div className="mr-auto text-sm">
        {total === 0 ? (
          <span>Faça o quiz de qualquer tópico. As questões que você errar voltam na Revisão hoje; as que acertar voltam em alguns dias, cada vez mais espaçadas.</span>
        ) : (
          <span>
            {due.length ? (
              <>
                <strong>{quais}</strong> {due.length === 1 ? "vence" : "vencem"} hoje
              </>
            ) : (
              "Nada vence hoje"
            )}{" "}
            · {total} no baralho · {solved} {solved === 1 ? "problema resolvido" : "problemas resolvidos"}
          </span>
        )}
      </div>
      {due.length > 0 && (
        <Button asChild size="sm">
          <Link href={nEx ? `/revisao?tipo=${nQ ? "tudo" : "exercicios"}` : "/revisao"}>Revisar</Link>
        </Button>
      )}
    </div>
  );
}
