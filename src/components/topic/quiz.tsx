"use client";
import { useState } from "react";
import type { Question } from "@/content/types";
import { recordAnswer, recordQuiz } from "@/lib/progress";
import { QuestionCard } from "./question-card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export function Quiz({ questions, quizKey }: { questions: Question[]; quizKey: string }) {
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const [round, setRound] = useState(0);
  const done = i >= questions.length;

  if (done) {
    const score = right / questions.length;
    return (
      <div className="space-y-3 rounded-xl border p-4 text-center">
        <div className="text-3xl font-bold">
          {right}/{questions.length}
        </div>
        <p className="text-sm text-muted-foreground">
          {score >= 0.8
            ? "Bom domínio. As questões voltam na Revisão em dias crescentes para fixar."
            : "Releia a teoria das questões erradas e refaça amanhã — errar agora e corrigir depois é exatamente como a memória se consolida."}
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            setI(0);
            setRight(0);
            setRound(round + 1);
          }}
        >
          Refazer
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border p-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>
          {i + 1}/{questions.length}
        </span>
        <Progress value={(i / questions.length) * 100} aria-label="Quanto do quiz já foi" className="h-1.5" />
      </div>
      <QuestionCard
        key={`${round}-${i}`}
        q={questions[i]}
        onAnswer={(ok) => {
          recordAnswer(questions[i].id, ok);
          const r = right + (ok ? 1 : 0);
          setRight(r);
          if (i === questions.length - 1) recordQuiz(quizKey, r / questions.length);
        }}
        onNext={() => setI(i + 1)}
        nextLabel={i === questions.length - 1 ? "Ver resultado" : "Próxima"}
      />
    </div>
  );
}
